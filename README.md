# LinearB Slack AI Bot

An AI-powered Slack bot that answers natural language questions about your engineering metrics using LinearB data and Claude AI.

## Features

- 🤖 **Natural Language Queries**: Ask questions in plain English
- 📊 **Real-time Metrics**: Fetch live data from LinearB
- 💬 **Multiple Interfaces**: Slash commands, @mentions, and DMs
- 🎯 **Smart Formatting**: Rich Slack Block Kit responses
- 📈 **Benchmark Comparisons**: See how your metrics compare to industry standards
- ⚡ **Fast Response**: Built on Deno for instant startup

## Prerequisites

- [Deno](https://deno.land/) installed (v1.40 or later)
- A Slack workspace where you can install apps
- An [Anthropic API key](https://console.anthropic.com/)
- A LinearB account with API access

## Quick Start

### 1. Install Deno

```bash
# macOS/Linux
curl -fsSL https://deno.land/install.sh | sh

# Windows
irm https://deno.land/install.ps1 | iex
```

### 2. Create Your Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click **Create New App** → **From a manifest**
3. Select your workspace
4. Paste the contents of `manifest.json` from this repo
5. Click **Create**
6. Navigate to **Install App** and click **Install to Workspace**

### 3. Get Your Slack Tokens

From your app's settings:

- **Bot User OAuth Token**: OAuth & Permissions → Copy the token starting with `xoxb-`
- **App-Level Token**: Basic Information → App-Level Tokens → Generate with `connections:write` scope
- **Signing Secret**: Basic Information → App Credentials → Signing Secret

### 4. Set Up Environment Variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env` with your tokens:

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_APP_TOKEN=xapp-your-app-token
SLACK_SIGNING_SECRET=your-signing-secret
ANTHROPIC_API_KEY=sk-ant-your-api-key
LINEARB_API_KEY=your-linearb-api-key
LINEARB_ORG_ID=your-org-id
```

### 5. Run the Bot

**Option 1: Use the startup script (recommended)**

```bash
./start.sh
```

**Option 2: Manual start**

```bash
# Load environment variables and start
export $(cat .env | grep -v '^#' | xargs) && deno task start

# Or for development with auto-reload
export $(cat .env | grep -v '^#' | xargs) && deno task dev
```

**Important**: The `.env` file must be **exported** to environment variables before Deno can read them. The `start.sh` script does this automatically.

You should see:

```
⚡️ LinearB AI Bot is running!
📊 Connected to LinearB
🤖 Claude AI ready
💬 Slack Socket Mode active

✨ Ready to answer questions about engineering metrics!
```

## Usage

### Slash Command

In any channel or DM:

```
/ask-linearb What's our average cycle time this month?
```

### @Mentions

Mention the bot in a channel:

```
@LinearB AI What's our average cycle time this month?
```

### Direct Messages

Send a DM to the bot:

```
Show me PRs waiting for review longer than 2 days
```

## Example Questions

- "What's our average cycle time this month?"
- "How many deployments did we have last week?"
- "Show me PRs waiting for review"
- "What's our deployment frequency?"
- "How does our review time compare to benchmarks?"
- "Show me incidents from the past week"
- "Which team has the best cycle time?"

## Project Structure

```
linearb-slack-bot/
├── main.ts                  # Entry point
├── deno.json               # Deno configuration
├── manifest.json           # Slack app manifest
├── README.md
├── .env.example
├── linearb/
│   ├── mod.ts
│   ├── mcp_client.ts      # LinearB MCP integration
│   ├── query_handler.ts   # Query parsing
│   └── types.ts           # TypeScript types
├── ai/
│   ├── mod.ts
│   ├── claude_client.ts   # Claude AI integration
│   └── prompts.ts         # System prompts and tools
└── slack_handlers/
    ├── mod.ts
    ├── commands.ts        # Slash command handlers
    ├── mentions.ts        # Mention/DM handlers
    └── formatters.ts      # Slack formatting utilities
```

## Development

### Run with auto-reload

```bash
deno task dev
```

### Check formatting

```bash
deno fmt
```

### Run linter

```bash
deno lint
```

## Deployment

### Deno Deploy (Recommended)

1. Push your code to GitHub
2. Go to [dash.deno.com](https://dash.deno.com/)
3. Create a new project
4. Link your GitHub repository
5. Set environment variables in the dashboard
6. Deploy!

### Docker

```bash
# Build
docker build -t linearb-slack-bot .

# Run
docker run -d \
  --env-file .env \
  --name linearb-bot \
  linearb-slack-bot
```

### Self-hosted

Run the bot on any server with Deno installed:

```bash
# Using systemd, PM2, or similar process manager
deno task start
```

## Troubleshooting

### Bot doesn't respond

1. Check that the app is installed in your workspace
2. Verify all environment variables are set correctly
3. Ensure Socket Mode is enabled in your Slack app settings
4. Check the bot has the required permissions (see `manifest.json`)

### API Errors

- **LinearB**: Verify your API key and organization ID
- **Anthropic**: Check your API key has available credits
- **Slack**: Ensure tokens are valid and not expired

### Connection Issues

If Socket Mode fails to connect:

1. Check your internet connection
2. Verify the app-level token has `connections:write` scope
3. Try regenerating the app-level token

## Architecture

The bot uses a multi-tier architecture:

1. **Slack Layer**: Handles user interactions (commands, mentions, DMs)
2. **AI Layer**: Claude processes natural language and determines what data to fetch
3. **MCP Layer**: Connects to LinearB MCP server using the MCP protocol (not simple HTTP!)
4. **Data Layer**: LinearB MCP client fetches engineering metrics via proper MCP tool calls
5. **Formatting Layer**: Converts data to rich Slack messages

### MCP Connection

The bot connects to the LinearB MCP server using the **Model Context Protocol**:

- Uses `@modelcontextprotocol/sdk` for proper MCP communication
- Connects via SSE (Server-Sent Events) transport
- Authenticates with `x-api-key` header
- Calls tools like `mcp_linearb_get_metrics`, `mcp_linearb_search_pull_requests`, etc.

**Important**: The MCP server at `https://mcp.linearb.io/mcp` is NOT a REST API - it requires the MCP SDK to communicate properly.

The bot uses Claude's tool use feature to dynamically call LinearB MCP tools based on user questions.

## Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `deno fmt` and `deno lint`
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues or questions:

- Open an issue on GitHub
- Check the [Slack Bolt documentation](https://slack.dev/bolt-js/)
- Review [LinearB API docs](https://docs.linearb.io/)
- See [Anthropic Claude docs](https://docs.anthropic.com/)
