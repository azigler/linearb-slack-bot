// Slack Block Kit formatting utilities

export interface BlockKitMessage {
  blocks: any[]
  text?: string
}

/**
 * Format a response message with rich Slack formatting
 */
export function formatResponse(
  question: string,
  answer: string
): BlockKitMessage {
  return {
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Question:* ${question}`,
        },
      },
      {
        type: "divider",
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: answer,
        },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: "💡 Powered by LinearB & Claude AI",
          },
        ],
      },
    ],
    text: answer, // Fallback text
  }
}

/**
 * Format an error message
 */
export function formatError(error: string): BlockKitMessage {
  return {
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `⚠️ *Error*\n${error}`,
        },
      },
    ],
    text: `Error: ${error}`,
  }
}

/**
 * Format a loading/thinking message
 */
export function formatThinking(): BlockKitMessage {
  return {
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "🤔 _Analyzing your question and fetching data from LinearB..._",
        },
      },
    ],
    text: "Thinking...",
  }
}

/**
 * Format metric data with visual indicators
 */
export function formatMetricValue(
  value: number,
  unit: string,
  trend?: "up" | "down" | "stable"
): string {
  const trendEmoji = trend === "up" ? "↑" : trend === "down" ? "↓" : "→"
  return `\`${value.toFixed(2)}\` ${unit} ${trendEmoji}`
}

/**
 * Format a comparison to benchmark
 */
export function formatBenchmarkComparison(
  value: number,
  benchmark: { elite?: number; high?: number; medium?: number; low?: number }
): string {
  if (benchmark.elite && value <= benchmark.elite) {
    return "🏆 *Elite* (Top 10%)"
  } else if (benchmark.high && value <= benchmark.high) {
    return "✅ *High* (Top 25%)"
  } else if (benchmark.medium && value <= benchmark.medium) {
    return "🟡 *Medium* (Top 50%)"
  } else {
    return "🔴 *Needs Improvement* (Below 50%)"
  }
}
