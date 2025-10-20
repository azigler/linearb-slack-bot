# 🚀 Quick Start - Get Running in 5 Minutes

This guide gets you up and running FAST. For detailed setup, see [SETUP.md](SETUP.md).

## Prerequisites

- Deno installed (get it: `curl -fsSL https://deno.land/install.sh | sh`)
- A Slack workspace (create one at slack.com)
- An Anthropic API key (get it at console.anthropic.com)

## 1. Create Your Slack App (2 minutes)

```bash
# 1. Go to: https://api.slack.com/apps
# 2. Click "Create New App" → "From a manifest"
# 3. Select your workspace
# 4. Copy the ENTIRE contents of manifest.json from this repo and paste it
# 5. Click "Create" → "Install to Workspace" → "Allow"
```

## 2. Get Your Tokens (1 minute)

From your app page (<https://api.slack.com/apps> → select your app):

```bash
# Bot Token (OAuth & Permissions page)
SLACK_BOT_TOKEN=xoxb-...

# App Token (Basic Information → App-Level Tokens → Generate)
# Add scope: connections:write
SLACK_APP_TOKEN=xapp-...

# Signing Secret (Basic Information → App Credentials)
SLACK_SIGNING_SECRET=...
```

Get Anthropic key from <https://console.anthropic.com/settings/keys>

## 3. Configure & Run (2 minutes)

```bash
# Create .env file
cat > .env << 'EOF'
SLACK_BOT_TOKEN=xoxb-your-token-here
SLACK_APP_TOKEN=xapp-your-token-here
SLACK_SIGNING_SECRET=your-secret-here
ANTHROPIC_API_KEY=sk-ant-your-key-here
LINEARB_API_KEY=your-linearb-key
LINEARB_ORG_ID=your-org-id
EOF

# Load environment and start
export $(cat .env | xargs)
deno task start
```

You should see:

```
⚡️ LinearB AI Bot is running!
📊 Connected to LinearB
🤖 Claude AI ready
💬 Slack Socket Mode active
```

## 4. Test It! (30 seconds)

In Slack, try:

```
/ask-linearb What's our cycle time this month?
```

Or mention the bot:

```
@LinearB AI Show me our deployment frequency
```

Or send a DM to the bot:

```
How many PRs were merged last week?
```

## Common Issues

**"Missing required Slack environment variables"**

- Run: `export $(cat .env | xargs)` before starting

**Bot doesn't respond**

- Make sure Socket Mode is ON (App Settings → Basic Information)
- Check app is installed to workspace
- Verify app-level token has `connections:write` scope

**"Cannot find module"**

- Normal on first run - Deno will download dependencies automatically
- Just wait a moment for initial cache

## Next Steps

- ✅ **Customize prompts**: Edit `ai/prompts.ts`
- ✅ **Add metrics**: Update `linearb/mcp_client.ts`
- ✅ **Deploy**: See [DEPLOYMENT.md](DEPLOYMENT.md)
- ✅ **Deep dive**: Read [README.md](README.md)

## Example Questions to Try

Once running, ask your bot:

- "What's our average cycle time this month?"
- "Show me PRs waiting for review"
- "How many deployments did we have last week?"
- "What's our deployment frequency?"
- "Show me incidents from the past week"
- "Which team has the best cycle time?"
- "How does our review time compare to benchmarks?"

---

**Need help?** Check [SETUP.md](SETUP.md) for detailed instructions or [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment.
