// View controls stay in memory; neither searches nor report text enter history storage.
export type ReportPage = number | 'rhythm' | 'compare' | 'selections' | 'density'
export interface NoteView {
  wall: boolean
  order: 'recent' | 'oldest' | 'rotate'
  type: '全部' | 'highlight' | 'thought'
  page: number
  feature: number
  bookSort: 'count' | 'recent'
}
export interface ViewSnapshot {
  reportPage: ReportPage
  compared?: [string, string]
  noteView: NoteView
  search: string
  category: string
  sort: string
  list: boolean
  shelfSelection?: string
  includeNotes: boolean
  selectedMonth?: string
  expandedModules: number[]
  scroll: number
}
export const lastMonthByRange = new Map<string, string>()
export const views = new Map<string, ViewSnapshot>()
let currentOwner = ''
let generation = 0
export const viewVersion = () => generation
export function clearViews() {
  generation++
  views.clear()
  lastMonthByRange.clear()
}
export function selectViewOwner(owner: string) {
  if (currentOwner !== owner) clearViews()
  currentOwner = owner
}
export function saveView(key: string, snapshot: ViewSnapshot, version: number) {
  if (version !== generation) return
  views.set(key, snapshot)
  // ponytail: retain 24 visited entries in memory; older navigation uses default controls.
  if (views.size > 24) views.delete(views.keys().next().value as string)
}
