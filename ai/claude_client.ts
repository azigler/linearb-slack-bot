// Claude AI client for processing user questions

import Anthropic from "@anthropic-ai/sdk"
import { SYSTEM_PROMPT, LINEARB_TOOLS } from "./prompts.ts"
import { LinearBMCPClient } from "../linearb/mcp_client.ts"

export class ClaudeClient {
  private client: Anthropic
  private linearbClient: LinearBMCPClient

  constructor(apiKey: string, linearbClient: LinearBMCPClient) {
    this.client = new Anthropic({ apiKey })
    this.linearbClient = linearbClient
  }

  /**
   * Process a user question and generate a response
   */
  async processQuestion(question: string): Promise<string> {
    try {
      const messages: Anthropic.MessageParam[] = [
        {
          role: "user",
          content: question,
        },
      ]

      let response = await this.client.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        tools: LINEARB_TOOLS as any,
        messages,
      })

      console.log(
        `[Claude] Initial response stop_reason: ${response.stop_reason}`
      )

      // Handle multiple rounds of tool use
      while (response.stop_reason === "tool_use") {
        // Find all tool use blocks in this response
        const toolUseBlocks = response.content.filter(
          (block) => block.type === "tool_use"
        ) as Anthropic.ToolUseBlock[]

        console.log(`[Claude] Found ${toolUseBlocks.length} tool use blocks`)

        // Add assistant's response to messages
        messages.push({
          role: "assistant",
          content: response.content,
        })

        // Execute all tools and collect results
        const toolResults: Anthropic.ToolResultBlockParam[] = []

        for (const toolUse of toolUseBlocks) {
          console.log(`[Claude] Executing tool: ${toolUse.name}`)
          try {
            const result = await this.executeToolUse(toolUse)
            toolResults.push({
              type: "tool_result",
              tool_use_id: toolUse.id,
              content: JSON.stringify(result),
            })
          } catch (error) {
            console.error(`[Claude] Tool execution error:`, error)
            toolResults.push({
              type: "tool_result",
              tool_use_id: toolUse.id,
              content: JSON.stringify({
                error: error instanceof Error ? error.message : "Unknown error",
              }),
              is_error: true,
            })
          }
        }

        // Add tool results to messages
        messages.push({
          role: "user",
          content: toolResults,
        })

        // Get next response from Claude
        response = await this.client.messages.create({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 4096,
          system: SYSTEM_PROMPT,
          tools: LINEARB_TOOLS as any,
          messages,
        })

        console.log(
          `[Claude] Next response stop_reason: ${response.stop_reason}`
        )
      }

      // Extract final text response
      const textBlock = response.content.find(
        (block) => block.type === "text"
      ) as Anthropic.TextBlock

      return textBlock?.text || "I couldn't generate a response."
    } catch (error) {
      console.error("Error processing question:", error)
      throw new Error(
        `Failed to process question: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      )
    }
  }

  /**
   * Execute a tool use request
   */
  private async executeToolUse(toolUse: Anthropic.ToolUseBlock): Promise<any> {
    const { name, input } = toolUse

    console.log(`Executing tool: ${name}`, input)

    switch (name) {
      case "get_linearb_metrics":
        return await this.linearbClient.getMetrics(input as any)

      case "search_pull_requests":
        return await this.linearbClient.searchPullRequests(input as any)

      case "search_incidents":
        return await this.linearbClient.searchIncidents(input as any)

      case "get_benchmark":
        return await this.linearbClient.getBenchmark(
          (input as any).metric_name,
          (input as any).aggregation
        )

      case "search_contributors":
        return await this.linearbClient.searchContributors(input as any)

      case "search_teams":
        return await this.linearbClient.searchTeams(
          (input as any).keyword,
          (input as any).type
        )

      default:
        return { error: `Unknown tool: ${name}` }
    }
  }
}
