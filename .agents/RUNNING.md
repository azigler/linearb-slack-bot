# 🎉 Your Bot is Running

## ✅ Status: WORKING

The LinearB Slack AI Bot has been successfully debugged and is now running with:

- ✅ Proper MCP SDK integration
- ✅ Connection to LinearB MCP server at `https://mcp.linearb.io/mcp`
- ✅ Slack Socket Mode connection established
- ✅ Claude AI ready for processing questions

## What We Fixed

### 1. Import Issues with Deno

**Problem**: Deno couldn't import from `@slack/bolt` properly
**Solution**: Changed to default import pattern:

```typescript
import pkg from "@slack/bolt"
const { App } = pkg
```

### 2. Missing Permissions

**Problem**: Slack SDK needed `--allow-sys` permission
**Solution**: Updated `deno.json` tasks to include `--allow-sys`

### 3. Environment Variables Not Loading

**Problem**: `.env` file existed but variables weren't being read
**Solution**: Created `start.sh` script that exports variables before running:

```bash
export $(cat .env | grep -v '^#' | xargs) && deno task start
```

### 4. MCP Integration

**Problem**: Initially tried to use HTTP calls instead of MCP protocol
**Solution**: Implemented proper MCP SDK client with:

- `@modelcontextprotocol/sdk` Client
- SSE transport layer
- Proper tool name prefixes (`mcp_linearb_*`)

## How to Start the Bot

### Simple Way

```bash
./start.sh
```

### Manual Way

```bash
export $(cat .env | grep -v '^#' | xargs) && deno task start
```

## Test It in Slack

Once running, try these commands in your Slack workspace:

### Slash Command

```
/ask-linearb What's our cycle time this month?
```

### @Mention in a Channel

```
@LinearB AI Show me PRs waiting for review
```

### Direct Message

Just DM the bot:

```
How many deployments did we have last week?
```

## What the Bot Does

1. **Receives question** from Slack (slash command, @mention, or DM)
2. **Claude AI analyzes** the natural language question
3. **Determines which LinearB metrics** to fetch
4. **Calls LinearB MCP server** using proper MCP protocol
5. **Gets real engineering metrics** from your LinearB instance
6. **Formats beautiful response** with Slack Block Kit
7. **Sends back to Slack** with insights and context

## Architecture Flow

```
User in Slack
    ↓
Slack Bot (Socket Mode)
    ↓
Claude AI (analyzes question)
    ↓
Tool Use Decision
    ↓
LinearB MCP Client
    ↓
MCP SDK (proper protocol)
    ↓
LinearB MCP Server (mcp.linearb.io)
    ↓
Real Engineering Metrics
    ↓
Claude formats response
    ↓
Slack Block Kit message
    ↓
User sees beautiful answer
```

## Logs You'll See

When the bot starts successfully:

```
⚡️ LinearB AI Bot is running!
📊 Connected to LinearB
🤖 Claude AI ready
💬 Slack Socket Mode active

✨ Ready to answer questions about engineering metrics!

[INFO] socket-mode:SocketModeClient:0 Now connected to Slack
```

When someone asks a question:

```
Getting metrics from LinearB: { metrics: [...], from_date: "...", to_date: "..." }
Calling MCP tool: mcp_linearb_get_metrics { ... }
```

## Files Created

- `start.sh` - Simple startup script
- Updated `deno.json` - Added `--allow-sys` permission
- Updated `README.md` - Added correct startup instructions
- Updated `main.ts` - Fixed Slack Bolt imports
- Updated `linearb/mcp_client.ts` - Proper MCP SDK integration

## Next Steps

1. **Test it** - Ask questions in Slack!
2. **Customize prompts** - Edit `ai/prompts.ts` to change bot behavior
3. **Add more metrics** - Extend `linearb/mcp_client.ts` with more queries
4. **Deploy** - See `DEPLOYMENT.md` for production options

## Troubleshooting

### Bot doesn't respond

- Check it's running: look for "⚡️ LinearB AI Bot is running!"
- Check Slack connection: look for "[INFO] socket-mode...Now connected to Slack"
- Make sure the bot is invited to the channel (for @mentions)

### Environment variable errors

- Use `./start.sh` instead of `deno task start`
- Or manually export: `export $(cat .env | xargs) && deno task start`

### MCP connection issues

- Check LinearB API key in `.env`
- Check network connectivity
- Look for MCP-related errors in logs

## Success Indicators

✅ Bot starts without errors
✅ Sees "Connected to LinearB"
✅ Sees "Now connected to Slack"
✅ Responds to `/ask-linearb` command
✅ Responds to @mentions
✅ Responds to DMs
✅ Returns real metrics (not errors)

---

**You're all set! The bot is ready to demo the LinearB MCP server integration.** 🚀
