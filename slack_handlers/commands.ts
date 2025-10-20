// Slash command handlers

import type bolt from "@slack/bolt"
type App = bolt.App
type SlackCommandMiddlewareArgs = bolt.SlackCommandMiddlewareArgs
type AllMiddlewareArgs = bolt.AllMiddlewareArgs
import { ClaudeClient } from "../ai/claude_client.ts"
import { formatResponse, formatError, formatThinking } from "./formatters.ts"

export function registerCommands(app: App, claudeClient: ClaudeClient) {
  /**
   * /ask-linearb slash command
   */
  app.command(
    "/ask-linearb",
    async ({
      command,
      ack,
      client,
      logger,
    }: SlackCommandMiddlewareArgs & AllMiddlewareArgs) => {
      try {
        // Acknowledge the command immediately
        await ack()

        const question = command.text.trim()

        if (!question) {
          await client.chat.postEphemeral({
            channel: command.channel_id,
            user: command.user_id,
            text: "Please provide a question. Example: `/ask-linearb What's our cycle time this month?`",
          })
          return
        }

        // Post a thinking message
        const thinkingMsg = formatThinking()
        const response = await client.chat.postEphemeral({
          channel: command.channel_id,
          user: command.user_id,
          ...thinkingMsg,
        })

        try {
          // Process the question with Claude
          const answer = await claudeClient.processQuestion(question)

          // Post the answer
          const answerMsg = formatResponse(question, answer)
          await client.chat.postMessage({
            channel: command.channel_id,
            ...answerMsg,
          })
        } catch (error) {
          logger.error("Error processing question:", error)
          const errorMsg = formatError(
            error instanceof Error
              ? error.message
              : "An unexpected error occurred while processing your question."
          )
          await client.chat.postMessage({
            channel: command.channel_id,
            ...errorMsg,
          })
        }
      } catch (error) {
        logger.error("Error in /ask-linearb command:", error)
      }
    }
  )
}
