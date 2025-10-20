// Query handler - maps natural language intents to LinearB queries

import type { LinearBQuery } from "./types.ts"

export class QueryHandler {
  /**
   * Parse a natural language question and extract query parameters
   */
  parseQuery(question: string): Partial<LinearBQuery> {
    const query: Partial<LinearBQuery> = {
      metrics: [],
    }

    const lowerQuestion = question.toLowerCase()

    // Detect metric types
    if (lowerQuestion.includes("cycle time")) {
      query.metrics?.push("branch.computed.cycle_time")
      query.aggregation = "p50"
    }

    if (
      lowerQuestion.includes("deployment") ||
      lowerQuestion.includes("deploy")
    ) {
      query.metrics?.push("releases.count")
    }

    if (
      lowerQuestion.includes("pr") ||
      lowerQuestion.includes("pull request")
    ) {
      query.metrics?.push("pr.merged", "pr.new")
    }

    if (lowerQuestion.includes("review time")) {
      query.metrics?.push("branch.review_time")
      query.aggregation = "p50"
    }

    // Detect time ranges
    if (
      lowerQuestion.includes("this month") ||
      lowerQuestion.includes("current month")
    ) {
      const now = new Date()
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
      query.fromDate = firstDay.toISOString().split("T")[0]
      query.toDate = now.toISOString().split("T")[0]
    } else if (lowerQuestion.includes("last week")) {
      const now = new Date()
      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      query.fromDate = lastWeek.toISOString().split("T")[0]
      query.toDate = now.toISOString().split("T")[0]
    } else if (lowerQuestion.includes("last 30 days")) {
      const now = new Date()
      const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      query.fromDate = lastMonth.toISOString().split("T")[0]
      query.toDate = now.toISOString().split("T")[0]
    }

    return query
  }

  /**
   * Get default date range (last 30 days)
   */
  getDefaultDateRange(): { fromDate: string; toDate: string } {
    const now = new Date()
    const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    return {
      fromDate: lastMonth.toISOString().split("T")[0],
      toDate: now.toISOString().split("T")[0],
    }
  }
}
