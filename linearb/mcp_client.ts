// LinearB MCP Client - proper MCP protocol implementation
// Connects to https://mcp.linearb.io/mcp using the Model Context Protocol

import type {
  MetricResult,
  Team,
  PullRequest,
  Branch,
  Incident,
} from "./types.ts"

/**
 * Client for interacting with LinearB MCP server
 * Uses mcp-remote as a subprocess to communicate via the MCP protocol
 */
export class LinearBMCPClient {
  private apiKey: string
  private mcpServerUrl: string = "https://mcp.linearb.io/mcp"
  private nodeCommand: string
  private mcpRemotePath: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
    // Use the exact paths from mcp-example.json config
    this.nodeCommand = "/Users/zig/.nvm/versions/node/v20.18.1/bin/node"
    this.mcpRemotePath = "/Users/zig/.nvm/versions/node/v20.18.1/bin/mcp-remote"
    console.log("✅ LinearB MCP Client initialized")
    console.log(`[MCP] Using node: ${this.nodeCommand}`)
    console.log(`[MCP] Using mcp-remote: ${this.mcpRemotePath}`)
  }

  /**
   * Call a tool on the LinearB MCP server using proper MCP protocol
   * Spawns mcp-remote as a subprocess and communicates via stdio
   */
  private async callMCPTool(
    toolName: string,
    args: Record<string, any>
  ): Promise<any> {
    console.log(`[MCP] Calling tool via MCP protocol: ${toolName}`)
    console.log(`[MCP] Args:`, JSON.stringify(args, null, 2))

    try {
      // Spawn mcp-remote process
      const command = new Deno.Command(this.nodeCommand, {
        args: [
          this.mcpRemotePath,
          this.mcpServerUrl,
          "--header",
          `x-api-key: ${this.apiKey}`,
        ],
        stdin: "piped",
        stdout: "piped",
        stderr: "piped",
      })

      const process = command.spawn()

      // Prepare MCP tool call message (JSON-RPC format)
      const mcpRequest = {
        jsonrpc: "2.0",
        id: Date.now(),
        method: "tools/call",
        params: {
          name: toolName,
          arguments: args,
        },
      }

      console.log(`[MCP] Sending request:`, JSON.stringify(mcpRequest))

      // Write request to stdin (but don't close it yet)
      const writer = process.stdin.getWriter()
      await writer.write(
        new TextEncoder().encode(JSON.stringify(mcpRequest) + "\n")
      )
      await writer.releaseLock()

      // Read response from stdout line by line
      const reader = process.stdout.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      // Set a timeout
      const timeoutMs = 30000
      const startTime = Date.now()

      try {
        while (Date.now() - startTime < timeoutMs) {
          const { done, value } = await reader.read()

          if (done) {
            break
          }

          buffer += decoder.decode(value, { stream: true })

          // Process complete lines
          const lines = buffer.split("\n")
          buffer = lines.pop() || ""

          for (const line of lines) {
            if (line.trim()) {
              console.log(`[MCP] Line:`, line.substring(0, 200))

              try {
                const response = JSON.parse(line)

                if (response.result) {
                  console.log(`[MCP] ✅ Got result from LinearB MCP server`)
                  reader.cancel()
                  process.stdin.close()
                  process.kill("SIGTERM")

                  // Unwrap MCP format: extract actual data from content wrapper
                  const mcpResult = response.result
                  if (mcpResult.content && mcpResult.content[0]?.text) {
                    try {
                      // MCP wraps the actual data in content[0].text as JSON string
                      const actualData = JSON.parse(mcpResult.content[0].text)
                      console.log(
                        `[MCP] Unwrapped data:`,
                        JSON.stringify(actualData).substring(0, 200)
                      )
                      return actualData
                    } catch {
                      // If not JSON, return the text as-is
                      return mcpResult.content[0].text
                    }
                  }

                  // Fallback: return as-is if format is unexpected
                  return mcpResult
                } else if (response.error) {
                  reader.cancel()
                  process.stdin.close()
                  process.kill("SIGTERM")
                  throw new Error(
                    `MCP Error: ${JSON.stringify(response.error)}`
                  )
                }
              } catch (parseError) {
                // Non-JSON line (log output), ignore
              }
            }
          }
        }

        reader.cancel()
        process.stdin.close()
        process.kill("SIGTERM")
        throw new Error("Timeout waiting for MCP response")
      } finally {
        reader.releaseLock()
      }
    } catch (error) {
      console.error(`[MCP] Error calling tool ${toolName}:`, error)
      throw error
    }
  }

  /**
   * Get metrics from LinearB
   */
  async getMetrics(params: {
    metrics: string[]
    teamIds?: string[]
    fromDate?: string
    toDate?: string
    aggregation?: string
    rollUp?: string
    groupBy?: string
  }): Promise<any> {
    console.log("Getting metrics from LinearB:", params)

    // Set sensible defaults: 7 days for date range
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const fromDate = params.fromDate || sevenDaysAgo.toISOString().split("T")[0]
    const toDate = params.toDate || now.toISOString().split("T")[0]

    // Build payload with only defined parameters
    const payload: any = {
      metrics: params.metrics,
      from_date: fromDate,
      to_date: toDate,
      aggregation: params.aggregation || "default",
      roll_up: params.rollUp || "custom",
      group_by: params.groupBy || "team",
    }

    // Only include arrays if they have values
    if (params.teamIds && params.teamIds.length > 0) {
      payload.team_ids = params.teamIds
    }

    return await this.callMCPTool("get_metrics", payload)
  }

  /**
   * Search for teams
   */
  async searchTeams(keyword?: string, type?: string): Promise<Team[]> {
    console.log("Searching teams:", { keyword, type })

    // Only include defined parameters (MCP server rejects null)
    const params: any = {
      limit: 50,
      keyword_match_type: "contains",
      offset: 0,
      nonmerged_members_only: false,
    }

    if (keyword) params.keyword = keyword
    if (type) params.type = type

    const result = await this.callMCPTool("search_teams_or_groups", params)

    return result.items || []
  }

  /**
   * Search pull requests
   */
  async searchPullRequests(params: {
    teamIds?: number[]
    state?: string[]
    updatedAfter?: string
    updatedBefore?: string
    limit?: number
  }): Promise<PullRequest[]> {
    console.log("Searching pull requests:", params)

    // Set sensible defaults: last 7 days
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const payload: any = {
      limit: params.limit || 50,
      updated_after:
        params.updatedAfter || sevenDaysAgo.toISOString().split("T")[0],
      updated_before: params.updatedBefore || now.toISOString().split("T")[0],
    }

    // Only include arrays if they have values
    if (params.teamIds && params.teamIds.length > 0) {
      payload.team_ids = params.teamIds
    }
    if (params.state && params.state.length > 0) {
      payload.state = params.state
    }

    const result = await this.callMCPTool("search_pull_requests", payload)

    return result.items || []
  }

  /**
   * Search branches
   */
  async searchBranches(params: {
    teamIds?: number[]
    branchStates?: string[]
    updatedAfter?: string
    updatedBefore?: string
    limit?: number
  }): Promise<Branch[]> {
    console.log("Searching branches:", params)

    // Set sensible defaults: last 7 days
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const payload: any = {
      limit: params.limit || 50,
      updated_after:
        params.updatedAfter || sevenDaysAgo.toISOString().split("T")[0],
      updated_before: params.updatedBefore || now.toISOString().split("T")[0],
    }

    // Only include arrays if they have values
    if (params.teamIds && params.teamIds.length > 0) {
      payload.team_ids = params.teamIds
    }
    if (params.branchStates && params.branchStates.length > 0) {
      payload.branch_states = params.branchStates
    }

    const result = await this.callMCPTool("search_branches", payload)

    return result.items || []
  }

  /**
   * Search incidents
   */
  async searchIncidents(params: {
    teams?: string[]
    statuses?: string[]
    issuedAtAfter?: string
    issuedAtBefore?: string
    limit?: number
  }): Promise<Incident[]> {
    console.log("Searching incidents:", params)

    // Set sensible defaults: last 30 days for incidents
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const payload: any = {
      limit: params.limit || 25,
      issued_at_after:
        params.issuedAtAfter || thirtyDaysAgo.toISOString().split("T")[0],
      issued_at_before:
        params.issuedAtBefore || now.toISOString().split("T")[0],
    }

    // Only include arrays if they have values
    if (params.teams && params.teams.length > 0) {
      payload.teams = params.teams
    }
    if (params.statuses && params.statuses.length > 0) {
      payload.statuses = params.statuses
    }

    const result = await this.callMCPTool("search_incidents", payload)

    return result.items || []
  }

  /**
   * Get metric benchmarks
   */
  async getBenchmark(metricName: string, aggregation?: string): Promise<any> {
    console.log("Getting benchmark:", { metricName, aggregation })

    const payload: any = {
      metric_name: metricName,
    }

    // Only include aggregation if provided
    if (aggregation) {
      payload.aggregation = aggregation
    }

    return await this.callMCPTool("get_metrics_benchmarks", payload)
  }

  /**
   * Get repository ID by name
   */
  async getRepositoryIdByName(name: string): Promise<number | null> {
    console.log("Getting repository ID:", name)

    const result = await this.callMCPTool("get_repository_id_by_name", {
      name: name,
    })

    return result?.id || null
  }

  /**
   * Search contributors by names or emails
   */
  async searchContributors(params: {
    names?: string[]
    emails?: string[]
  }): Promise<any> {
    console.log("Searching contributors:", params)

    const args: any = {}
    if (params.names && params.names.length > 0) args.names = params.names
    if (params.emails && params.emails.length > 0) args.emails = params.emails

    return await this.callMCPTool("search_contributors", args)
  }
}
