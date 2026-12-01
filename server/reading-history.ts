import { shanghaiDate } from '../shared/report'
import { arr, dailySeconds, num, obj, str, type CollectorState, type Operation } from './collector'
import type { JsonObject } from './weread'

const startDay = (op: Operation) => shanghaiDate(new Date(Number(op.params.baseTime) * 1000))

export async function hydrateHistory(db: D1Database, credentialTag: string, state: CollectorState) {
  const { range } = state
  if (range.key === 'overall') return false
  const [days, periods] = (await db.batch([
    db
      .prepare(
        'SELECT day, seconds FROM reading_day WHERE credential_tag=? AND day BETWEEN ? AND ?',
      )
      .bind(credentialTag, range.start, range.end),
    db
      .prepare(
        "SELECT mode, start_day, statistics FROM reading_period WHERE credential_tag=? AND mode IN ('monthly', 'annually') AND start_day BETWEEN ? AND ?",
      )
      .bind(credentialTag, range.start, range.end),
  ])) as [
    D1Result<{ day: string; seconds: number }>,
    D1Result<{ mode: string; start_day: string; statistics: string }>,
  ]

  state.historyDays = Object.fromEntries(days.results.map((row) => [row.day, row.seconds]))
  const available = new Map(
    periods.results.map((row) => [`${row.mode}:${row.start_day}`, row.statistics]),
  )
  let hasHistory = days.results.length > 0
  state.queue = state.queue.filter((op) => {
    if (op.params.mode !== 'monthly' && op.params.mode !== 'annually') return true
    const snapshot = available.get(`${op.params.mode}:${startDay(op)}`)
    if (snapshot === undefined) return true
    const statistics = JSON.parse(snapshot) as JsonObject
    state.results[op.id] = statistics
    hasHistory ||= Object.keys(statistics).length > 0
    return (
      op.params.mode === 'monthly' &&
      (statistics.totalReadTime == null || statistics.readDays == null)
    )
  })
  return hasHistory
}

const rows = (value: unknown, project: (row: JsonObject) => JsonObject) =>
  Array.isArray(value) ? arr(value).map(project) : undefined

const hasFigures = (items: JsonObject[] | undefined, ...fields: string[]) =>
  items?.length === 0 || items?.some((row) => fields.some((field) => row[field] !== undefined))

function periodStatistics(result: JsonObject, mode: 'annually' | 'monthly') {
  const preferences = {
    readLongest: rows(result.readLongest, (row) => ({
      readTime: num(row.readTime),
      book: { bookId: str(obj(row.book).bookId), title: str(obj(row.book).title) },
      albumInfo: { albumId: str(obj(row.albumInfo).albumId), name: str(obj(row.albumInfo).name) },
    })),
    preferCategory: rows(result.preferCategory, (row) => ({
      categoryTitle: str(row.categoryTitle),
      val: num(row.val),
      readingTime: num(row.readingTime),
    })),
    preferAuthor: rows(result.preferAuthor, (row) => ({
      name: str(row.name),
      count: num(row.count),
      readTime: str(row.readTime),
    })),
    preferPublisher: rows(result.preferPublisher, (row) => ({
      name: str(row.name),
      count: num(row.count),
    })),
    preferTime:
      Array.isArray(result.preferTime) &&
      result.preferTime.length === 24 &&
      result.preferTime.every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0)
        ? result.preferTime
        : undefined,
  }
  const seconds = num(result.totalReadTime)
  const days = num(result.readDays)
  const totalReadTime = seconds != null && seconds >= 0 ? seconds : undefined
  const readDays = days != null && days >= 0 ? days : undefined
  if (mode === 'annually')
    return (totalReadTime != null && readDays != null) ||
      preferences.preferTime ||
      hasFigures(preferences.readLongest, 'readTime') ||
      hasFigures(preferences.preferCategory, 'readingTime', 'val') ||
      hasFigures(preferences.preferAuthor, 'count') ||
      hasFigures(preferences.preferPublisher, 'count')
      ? preferences
      : undefined
  const month = {
    totalReadTime,
    readDays,
    wrReadTime: num(result.wrReadTime),
    wrListenTime: num(result.wrListenTime),
    readStat: rows(result.readStat, (row) => ({ stat: str(row.stat), counts: str(row.counts) })),
    ...preferences,
  }
  return Object.values(month).some((v) => v !== undefined) ? month : undefined
}

export function historyWrites(
  db: D1Database,
  credentialTag: string,
  op: Operation,
  state: CollectorState,
  acceptedToken: string,
  sampledAt: Date,
): D1PreparedStatement[] {
  const mode = op.params.mode
  const result = state.results[op.id]
  if (!result || mode === 'overall') return []
  if (
    state.queue.some((pending) => pending.id === op.id) ||
    state.failed.some((failed) => failed.id === op.id)
  )
    return []

  const today = shanghaiDate(sampledAt)
  const collectedAt = sampledAt.toISOString()
  const statements: D1PreparedStatement[] = []
  if (mode === 'weekly' || mode === 'monthly') {
    const days = Object.entries(dailySeconds(result, state.range)).filter(([day]) => day < today)
    if (days.length)
      statements.push(
        db
          .prepare(
            `INSERT INTO reading_day(credential_tag, day, seconds, collected_at)
          SELECT ?, key, value, ? FROM json_each(?)
          WHERE EXISTS (SELECT 1 FROM entity WHERE id='current' AND token=?)
          ON CONFLICT(credential_tag, day) DO UPDATE SET seconds=excluded.seconds, collected_at=excluded.collected_at`,
          )
          .bind(
            credentialTag,
            collectedAt,
            JSON.stringify(Object.fromEntries(days)),
            acceptedToken,
          ),
      )
  }
  if (mode === 'monthly' || mode === 'annually') {
    const start = startDay(op)
    const length = mode === 'monthly' ? 7 : 4
    if (start.slice(0, length) < today.slice(0, length)) {
      const statistics = periodStatistics(result, mode)
      if (statistics)
        statements.push(
          db
            .prepare(
              `INSERT INTO reading_period(credential_tag, mode, start_day, statistics, collected_at)
            SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM entity WHERE id='current' AND token=?)
            ON CONFLICT(credential_tag, mode, start_day) DO UPDATE SET statistics=excluded.statistics, collected_at=excluded.collected_at`,
            )
            .bind(
              credentialTag,
              mode,
              start,
              JSON.stringify(statistics),
              collectedAt,
              acceptedToken,
            ),
        )
    }
  }
  return statements
}
