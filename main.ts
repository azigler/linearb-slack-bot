#!/usr/bin/env -S deno run --allow-net --allow-env --allow-read

// LinearB Slack AI Bot - Main entry point

import pkg from "@slack/bolt"
const { App } = pkg
import { LinearBMCPClient } from "./linearb/mcp_client.ts"
import { ClaudeClient } from "./ai/claude_client.ts"
import { registerCommands } from "./slack_handlers/commands.ts"
import { registerMentions } from "./slack_handlers/mentions.ts"

// Load environment variables
const SLACK_BOT_TOKEN = Deno.env.get("SLACK_BOT_TOKEN")
const SLACK_APP_TOKEN = Deno.env.get("SLACK_APP_TOKEN")
const SLACK_SIGNING_SECRET = Deno.env.get("SLACK_SIGNING_SECRET")
const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY")
const LINEARB_API_KEY = Deno.env.get("LINEARB_API_KEY")

// Validate required environment variables
if (!SLACK_BOT_TOKEN || !SLACK_APP_TOKEN || !SLACK_SIGNING_SECRET) {
  console.error("❌ Missing required Slack environment variables!")
  console.error(
    "Required: SLACK_BOT_TOKEN, SLACK_APP_TOKEN, SLACK_SIGNING_SECRET"
  )
  Deno.exit(1)
}

if (!ANTHROPIC_API_KEY) {
  console.error("❌ Missing ANTHROPIC_API_KEY environment variable!")
  Deno.exit(1)
}

if (!LINEARB_API_KEY) {
  console.error("❌ Missing LINEARB_API_KEY environment variable!")
  console.error("This is required to connect to the LinearB MCP server")
  Deno.exit(1)
}

// Initialize clients
const linearbClient = new LinearBMCPClient(LINEARB_API_KEY)
const claudeClient = new ClaudeClient(ANTHROPIC_API_KEY, linearbClient)

// Initialize Slack app with Socket Mode
const app = new App({
  token: SLACK_BOT_TOKEN,
  appToken: SLACK_APP_TOKEN,
  socketMode: true,
  signingSecret: SLACK_SIGNING_SECRET,
})

// Register handlers
registerCommands(app, claudeClient)
registerMentions(app, claudeClient)

// Error handling
app.error(async (error) => {
  console.error("⚠️  App error:", error)
})

// Start the app
;(async () => {
  try {
    await app.start()
    console.log("⚡️ LinearB AI Bot is running!")
    console.log("📊 Connected to LinearB")
    console.log("🤖 Claude AI ready")
    console.log("💬 Slack Socket Mode active")
    console.log("\n✨ Ready to answer questions about engineering metrics!\n")
  } catch (error) {
    console.error("❌ Failed to start the app:", error)
    Deno.exit(1)
  }
})()
