import { type Insights, periodDifference } from '@shared/insights'
import type { PeriodStatistics } from '@shared/report'

function endOfMonth(period: PeriodStatistics) {
  if (!/^\d{4}-(?:0[1-9]|1[0-2])-01$/.test(period.start)) return null
  const start = new Date(`${period.start}T00:00:00Z`)
  start.setUTCMonth(start.getUTCMonth() + 1)
  start.setUTCDate(0)
  return start.toISOString().slice(0, 10) === period.end ? start : null
}

function timeDifference(seconds: number) {
  if (seconds < 60) return '不足 1 分钟'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} 分钟`
  return `${Math.round(seconds / 360) / 10} 小时`
}

export function overviewMonthChange(comparison: Insights['comparison'] | undefined) {
  if (comparison?.periods?.length !== 2) return null
  const [previous, current] = comparison.periods
  const previousEnd = endOfMonth(previous)
  if (!previousEnd || !endOfMonth(current)) return null
  previousEnd.setUTCDate(previousEnd.getUTCDate() + 1)
  if (previousEnd.toISOString().slice(0, 10) !== current.start) return null

  const time = periodDifference(previous, current, 'seconds')
  const change = time ?? periodDifference(previous, current, 'readDays')
  if (!change) return null

  const crossYear = previous.start.slice(0, 4) !== current.start.slice(0, 4)
  const label = (start: string) =>
    `${crossYear ? `${start.slice(0, 4)} 年 ` : ''}${Number(start.slice(5, 7))} 月`
  const monthLabel = label(current.start)
  const metric = time ? '阅读与收听时长' : '有效阅读日'
  const amount = Math.abs(change.difference)
  const direction = change.difference > 0 ? '多了' : '少了'
  const result =
    amount === 0
      ? '持平'
      : `${direction}${time && amount < 60 ? '' : ' '}${time ? timeDifference(amount) : `${amount} 天`}`
  return {
    previousTimeMonth: time ? previous.start.slice(0, 7) : undefined,
    month: current.start.slice(0, 7),
    monthLabel,
    context: `${monthLabel}的${metric}${amount === 0 ? '与' : '比'} ${label(previous.start)}`,
    result,
  }
}
