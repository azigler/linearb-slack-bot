// App mention and DM handlers

import type bolt from "@slack/bolt"
type App = bolt.App
type AllMiddlewareArgs = bolt.AllMiddlewareArgs
import { ClaudeClient } from "../ai/claude_client.ts"
import { formatResponse, formatError } from "./formatters.ts"

export function registerMentions(app: App, claudeClient: ClaudeClient) {
  /**
   * Handle @bot mentions in channels
   */
  app.event(
    "app_mention",
    async ({ event, client, logger }: AllMiddlewareArgs) => {
      try {
        // Extract the question (remove the bot mention)
        const question = event.text.replace(/<@[A-Z0-9]+>/g, "").trim()

        if (!question) {
          await client.chat.postMessage({
            channel: event.channel,
            thread_ts: event.ts,
            text: "Hi! Ask me a question about your engineering metrics. For example: _What's our average cycle time?_",
          })
          return
        }

        // Show typing indicator (via a reaction)
        await client.reactions.add({
          channel: event.channel,
          name: "thinking_face",
          timestamp: event.ts,
        })

        try {
          // Process the question
          const answer = await claudeClient.processQuestion(question)

          // Remove the thinking reaction
          await client.reactions.remove({
            channel: event.channel,
            name: "thinking_face",
            timestamp: event.ts,
          })

          // Reply in thread
          const responseMsg = formatResponse(question, answer)
          await client.chat.postMessage({
            channel: event.channel,
            thread_ts: event.ts,
            ...responseMsg,
          })
        } catch (error) {
          logger.error("Error processing mention:", error)

          await client.reactions.remove({
            channel: event.channel,
            name: "thinking_face",
            timestamp: event.ts,
          })

          const errorMsg = formatError(
            error instanceof Error
              ? error.message
              : "Sorry, I encountered an error processing your question."
          )
          await client.chat.postMessage({
            channel: event.channel,
            thread_ts: event.ts,
            ...errorMsg,
          })
        }
      } catch (error) {
        logger.error("Error in app_mention handler:", error)
      }
    }
  )

  /**
   * Handle direct messages
   */
  app.event("message", async ({ event, client, logger }: AllMiddlewareArgs) => {
    try {
      // Only handle DMs (channel type is 'im')
      if (event.channel_type !== "im") {
        return
      }

      // Ignore bot messages and messages with subtypes (like message_changed)
      if (event.subtype || event.bot_id) {
        return
      }

      const question = event.text?.trim()

      if (!question) {
        return
      }

      // Show typing indicator
      await client.reactions.add({
        channel: event.channel,
        name: "thinking_face",
        timestamp: event.ts,
      })

      try {
        // Process the question
        const answer = await claudeClient.processQuestion(question)

        // Remove thinking reaction
        await client.reactions.remove({
          channel: event.channel,
          name: "thinking_face",
          timestamp: event.ts,
        })

        // Reply
        const responseMsg = formatResponse(question, answer)
        await client.chat.postMessage({
          channel: event.channel,
          ...responseMsg,
        })
      } catch (error) {
        logger.error("Error processing DM:", error)

        await client.reactions.remove({
          channel: event.channel,
          name: "thinking_face",
          timestamp: event.ts,
        })

        const errorMsg = formatError(
          error instanceof Error
            ? error.message
            : "Sorry, I encountered an error processing your question."
        )
        await client.chat.postMessage({
          channel: event.channel,
          ...errorMsg,
        })
      }
    } catch (error) {
      logger.error("Error in message handler:", error)
    }
  })
}
