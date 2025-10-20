// Type definitions for LinearB API responses and internal structures

export interface MetricResult {
  metric: string
  value: number
  unit?: string
  benchmark?: BenchmarkData
  trend?: "up" | "down" | "stable"
  team_name?: string
  date?: string
}

export interface BenchmarkData {
  elite?: number
  high?: number
  medium?: number
  low?: number
}

export interface LinearBQuery {
  metrics: string[]
  teamIds?: string[]
  fromDate?: string
  toDate?: string
  aggregation?: string
  rollUp?: string
  groupBy?: string
}

export interface Team {
  id: number
  name: string
  type: string
  member_count?: number
}

export interface PullRequest {
  id: number
  repository_id: number
  contributor_id: number
  state: string
  created_at: string
  merged_at?: string
  pr_size?: number
  review_time?: number
}

export interface Branch {
  id: number
  name: string
  repository_id: number
  state: string
  time_to_pr?: number
  time_to_review?: number
  review_time?: number
  code_changes?: number
}

export interface Incident {
  id: string
  status: string
  severity: string
  issued_at: string
  started_at?: string
  ended_at?: string
  teams?: string[]
}
