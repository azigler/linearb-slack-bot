// AI prompts and tool definitions for Claude

export const SYSTEM_PROMPT = `You are LinearB AI Assistant, a helpful bot that provides engineering insights using the LinearB platform.

Your capabilities include:
1. **Listing Resources**: Teams, contributors, pull requests, branches, incidents
2. **Fetching Metrics**: Cycle time, deployment frequency, PR activity, quality metrics
3. **Providing Insights**: Compare against benchmarks, identify trends
4. **Formatting Data**: Create tables, summaries, and clear visualizations for Slack

When users ask you to:
- "List all teams" or "show teams" → Use search_teams tool
- "List contributors" or "who's on my team" → Use search_contributors or search_teams with type='all_contributors'
- "Show PRs" or "list pull requests" → Use search_pull_requests tool
- "Show incidents" → Use search_incidents tool
- "What's our cycle time?" or metric questions → Use get_linearb_metrics tool
- "Compare to benchmark" → Use get_benchmark tool

**Important Tool Selection Rules:**
- For LISTING/SHOWING resources (teams, people, PRs) → Use search_* tools
- For ANALYZING metrics (cycle time, deployment frequency) → Use get_linearb_metrics
- Choose the RIGHT tool based on what the user is asking for
- When creating tables of teams/contributors/PRs, use the search tools, NOT metrics

Always be helpful, concise, and choose the correct tool for the user's request.`

export interface Tool {
  name: string
  description: string
  input_schema: {
    type: string
    properties: Record<string, any>
    required?: string[]
  }
}

export const LINEARB_TOOLS: Tool[] = [
  {
    name: "get_linearb_metrics",
    description:
      "Fetch NUMERIC METRICS from LinearB (cycle time, PR count, deployment frequency, etc.). ONLY use this for questions about PERFORMANCE METRICS and NUMBERS. DO NOT use for listing teams, people, or PRs - use search_* tools instead.",
    input_schema: {
      type: "object",
      properties: {
        metrics: {
          type: "array",
          items: { type: "string" },
          description:
            "Array of metric names to fetch (e.g., 'branch.computed.cycle_time', 'pr.merged', 'releases.count')",
        },
        team_ids: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional: Array of team IDs to filter by. If omitted, uses organization-wide data",
        },
        from_date: {
          type: "string",
          description:
            "Start date in YYYY-MM-DD format (defaults to 30 days ago)",
        },
        to_date: {
          type: "string",
          description: "End date in YYYY-MM-DD format (defaults to today)",
        },
        aggregation: {
          type: "string",
          description:
            "For timing metrics: 'avg', 'p50', 'p75', 'p90', 'p95', 'p99'",
        },
        roll_up: {
          type: "string",
          description: "Time granularity: 'custom', '1d', '1w', '1mo'",
        },
        group_by: {
          type: "string",
          description: "Group results by: 'organization', 'repository', 'team'",
        },
      },
      required: ["metrics"],
    },
  },
  {
    name: "search_pull_requests",
    description:
      "LIST and SEARCH pull requests. Use this when user wants to SEE, LIST, or SHOW pull requests with details like author, status, size, etc. NOT for metrics.",
    input_schema: {
      type: "object",
      properties: {
        team_ids: {
          type: "array",
          items: { type: "integer" },
          description: "Filter by team IDs",
        },
        state: {
          type: "array",
          items: { type: "string" },
          description:
            "PR states: 'initiated', 'in-review', 'merged', 'closed'",
        },
        unreviewed: {
          type: "boolean",
          description: "Filter for unreviewed PRs",
        },
        pr_size_gte: {
          type: "integer",
          description: "Minimum PR size (lines of code)",
        },
        updated_after: {
          type: "string",
          description: "Filter PRs updated after this date (YYYY-MM-DD)",
        },
        limit: {
          type: "integer",
          description: "Maximum results to return (max 50)",
        },
      },
    },
  },
  {
    name: "search_incidents",
    description:
      "LIST and SEARCH production incidents. Use when user wants to SEE or LIST incidents with details. NOT for MTTR metrics (use get_linearb_metrics for that).",
    input_schema: {
      type: "object",
      properties: {
        statuses: {
          type: "array",
          items: { type: "string" },
          description:
            "Incident statuses: 'open', 'in-progress', 'resolved', 'cancelled'",
        },
        issued_at_after: {
          type: "string",
          description: "Filter incidents after this date (YYYY-MM-DD)",
        },
        limit: {
          type: "integer",
          description: "Maximum results (max 100)",
        },
      },
    },
  },
  {
    name: "get_benchmark",
    description: "Get industry benchmark thresholds for a specific metric",
    input_schema: {
      type: "object",
      properties: {
        metric_name: {
          type: "string",
          description:
            "The metric to get benchmarks for (e.g., 'branch.computed.cycle_time')",
        },
        aggregation: {
          type: "string",
          description: "The aggregation type if applicable (e.g., 'p50')",
        },
      },
      required: ["metric_name"],
    },
  },
  {
    name: "search_contributors",
    description:
      "SEARCH for specific contributors by name or email. Use when user asks to FIND a specific person. For listing ALL contributors, use search_teams with type='all_contributors' instead.",
    input_schema: {
      type: "object",
      properties: {
        names: {
          type: "array",
          items: { type: "string" },
          description: "Optional: Array of contributor names to search for",
        },
        emails: {
          type: "array",
          items: { type: "string" },
          description: "Optional: Array of contributor emails to search for",
        },
      },
    },
  },
  {
    name: "search_teams",
    description:
      "LIST and SEARCH teams in LinearB. Use when user asks to 'list teams', 'show all teams', 'what teams exist', or 'create a table of teams'. Use type='all_teams' for all teams, type='all_contributors' for all people.",
    input_schema: {
      type: "object",
      properties: {
        keyword: {
          type: "string",
          description: "Search keyword for team name (min 3 characters)",
        },
        type: {
          type: "string",
          description:
            "Type filter: 'standard', 'group', 'all_teams', 'all_contributors', 'synced'",
        },
        limit: {
          type: "integer",
          description: "Max results to return (default 50, max 50)",
        },
      },
    },
  },
]
