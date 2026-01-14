# LinearB Slack AI Bot - Project Summary

## 📋 What We Built

A production-ready Slack AI bot that answers natural language questions about engineering metrics using LinearB data and Claude AI.

## 🏗️ Architecture

```
┌──────────────┐
│  Slack User  │
└──────┬───────┘
       │ /ask-linearb or @mention
       ▼
┌──────────────────────┐
│   Slack Bolt App     │
│   (Socket Mode)      │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   Claude AI          │◄──────── System Prompts & Tools
│   (Anthropic)        │
└──────────┬───────────┘
           │ Tool Use
           ▼
┌──────────────────────┐
│  LinearB MCP Client  │
│  (via MCP Server)    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   LinearB API        │
│   (Engineering Data) │
└──────────────────────┘
```

## 📁 File Structure

```
linearb-slack-bot/
├── main.ts                    # Application entry point
├── deno.json                  # Deno configuration
├── manifest.json              # Slack app configuration
│
├── ai/                        # Claude AI integration
│   ├── claude_client.ts       # Anthropic SDK client
│   ├── prompts.ts            # System prompts & tool definitions
│   └── mod.ts
│
├── linearb/                   # LinearB integration
│   ├── mcp_client.ts         # MCP server client
│   ├── query_handler.ts      # Query parsing
│   ├── types.ts              # TypeScript interfaces
│   └── mod.ts
│
├── slack_handlers/            # Slack event handlers
│   ├── commands.ts           # Slash command handler
│   ├── mentions.ts           # @mention & DM handlers
│   ├── formatters.ts         # Block Kit formatting
│   └── mod.ts
│
├── scripts/
│   └── setup.sh              # Automated setup script
│
└── docs/
    ├── README.md             # Main documentation
    ├── QUICKSTART.md         # 5-minute setup guide
    ├── SETUP.md              # Detailed setup instructions
    └── DEPLOYMENT.md         # Production deployment guide
```

## 🔑 Key Features

### 1. **Natural Language Processing**

- Users ask questions in plain English
- Claude interprets intent and determines needed data
- No need to learn complex query syntax

### 2. **Multiple Interaction Methods**

- **Slash Command**: `/ask-linearb <question>`
- **@Mentions**: Tag bot in any channel
- **Direct Messages**: Private conversations

### 3. **Rich Slack Formatting**

- Uses Slack Block Kit for beautiful responses
- Visual indicators (emoji, formatting)
- Contextual information and links

### 4. **LinearB Integration**

- Fetches real-time engineering metrics
- Supports all major metric categories:
  - Cycle time & delivery flow
  - PR activity
  - Code quality
  - Deployments
  - Incidents
- Industry benchmark comparisons

### 5. **Intelligent Responses**

- Claude provides context and insights
- Not just raw numbers
- Actionable recommendations

## 🛠️ Technology Stack

| Component | Technology | Why? |
|-----------|-----------|------|
| Runtime | Deno | Fast, secure, TypeScript-native |
| Slack Framework | Bolt for JavaScript | Official, feature-rich |
| AI | Anthropic Claude | Best-in-class reasoning |
| Data Source | LinearB MCP Server | Engineering metrics |
| Language | TypeScript | Type safety, great DX |

## 🚀 Deployment Options

1. **Deno Deploy** (recommended)
   - Free tier available
   - Zero configuration
   - Auto-scaling

2. **Docker**
   - Works anywhere
   - Easy to deploy to any cloud

3. **VPS/Self-hosted**
   - Full control
   - Use systemd or PM2

4. **Railway, Fly.io, etc.**
   - Simple push-to-deploy
   - Modern platforms

## 📊 What Metrics Can It Answer?

### Cycle Time & Delivery

- Overall cycle time
- Time to PR (coding time)
- Time to review (pickup time)
- Review time
- Deploy time

### PR Activity

- PRs opened/merged
- PR size
- Review depth
- Merge frequency

### Code Metrics

- Code changes
- Commits
- Coding days
- New work vs refactor vs rework ratios

### Quality & Risk

- High-risk PRs
- Large PRs
- PRs waiting for review
- Merged without review
- MTTR (mean time to restore)
- Change failure rate

### Deployments

- Deployment frequency
- Deploy count
- Release tracking

### Incidents

- Incident tracking
- Resolution time
- Status monitoring

## 🔒 Security

- Socket Mode (no public URLs needed)
- Environment variables for secrets
- Deno's permission model
- No data persistence (stateless)
- Secure API communication

## 🎯 Use Cases

1. **Team Standups**
   - "What's our cycle time this sprint?"
   - "How many PRs did we merge yesterday?"

2. **Sprint Retrospectives**
   - "Show me our metrics for the last 2 weeks"
   - "Which PRs are still waiting for review?"

3. **Leadership Updates**
   - "How does our deployment frequency compare to benchmarks?"
   - "What's our MTTR trend?"

4. **Developer Self-Service**
   - "Show me my open PRs"
   - "What's the team's average review time?"

5. **Incident Analysis**
   - "Show me incidents from last week"
   - "What's our change failure rate?"

## 🔄 How It Works

1. **User asks a question** in Slack
   - Via `/ask-linearb`, @mention, or DM

2. **Bolt receives the event** via Socket Mode
   - Acknowledges immediately
   - Shows "thinking" indicator

3. **Claude processes the question**
   - Understands user intent
   - Determines which metrics to fetch
   - Uses tool calling to request data

4. **LinearB MCP client fetches data**
   - Connects to LinearB MCP server
   - Retrieves requested metrics
   - Returns structured data

5. **Claude generates response**
   - Interprets the data
   - Provides context and insights
   - Compares to benchmarks

6. **Bolt sends formatted response**
   - Uses Block Kit for rich formatting
   - Includes visual indicators
   - Posts in Slack

## 🎨 Customization Options

### Prompts (`ai/prompts.ts`)

- Modify system prompt for different tone
- Add/remove tool definitions
- Customize response format

### Metrics (`linearb/mcp_client.ts`)

- Add new metric queries
- Create custom aggregations
- Build specialized queries

### Formatting (`slack_handlers/formatters.ts`)

- Change Block Kit layouts
- Adjust colors and emojis
- Add charts or visualizations

### Handlers

- Add new slash commands
- Create interactive buttons
- Implement workflows

## 📈 Performance

- **Cold start**: < 1 second (Deno)
- **Response time**: 2-5 seconds (depends on Claude + LinearB)
- **Memory**: ~50-100MB
- **Concurrent users**: Limited by API rate limits

## 🧪 Testing Locally

```bash
# 1. Set up environment
cp env-template.txt .env
# Edit .env with your credentials

# 2. Load environment
export $(cat .env | xargs)

# 3. Run
deno task start

# 4. Test in Slack
/ask-linearb What's our cycle time?
```

## 📝 Next Steps & Ideas

### Immediate Improvements

- [ ] Add caching for frequently requested metrics
- [ ] Implement rate limiting
- [ ] Add more example questions
- [ ] Create interactive buttons for common queries

### Content Source Delineation (Priority)

Based on trace feedback (Trace ID: `4e80b2a7-507f-437c-8946-e55f63165a4f`):

- [ ] Update system prompt with source guidelines (LinearB Blog vs Dev Interrupted)
- [ ] Implement source context detection in query processing
- [ ] Add response validation to catch incorrect source recommendations
- [ ] Create content source configuration file
- [ ] Add logging for source recommendation violations

**Key Rule**: LinearB Blog is the primary content platform. Dev Interrupted is for LinearB ads only - never suggest DI for content creation/updates.

See: `.agents/CONTENT-SOURCE-DELINEATION.md` for full proposal

### Future Features

- [ ] Scheduled reports (daily/weekly summaries)
- [ ] Slack workflow integration
- [ ] Team-specific dashboards
- [ ] Trend notifications
- [ ] Custom metric definitions
- [ ] Multi-turn conversations with context
- [ ] Visualization generation
- [ ] Integration with Jira/GitHub directly

### Advanced Ideas

- [ ] Voice input (Slack huddles)
- [ ] Proactive insights (alert on anomalies)
- [ ] Predictive analytics
- [ ] Team benchmarking
- [ ] Custom KPI tracking
- [ ] Integration with BI tools

## 🤝 Contributing

See the codebase structure:

- Add metrics: `linearb/mcp_client.ts`
- Add prompts: `ai/prompts.ts`
- Add handlers: `slack_handlers/`
- Update types: `linearb/types.ts`

## 📚 Documentation

- **QUICKSTART.md**: Get running in 5 minutes
- **SETUP.md**: Detailed setup instructions
- **DEPLOYMENT.md**: Production deployment
- **README.md**: Complete reference

## 🎓 Learning Resources

- [Slack Bolt Documentation](https://slack.dev/bolt-js/)
- [Anthropic Claude Documentation](https://docs.anthropic.com/)
- [LinearB Documentation](https://docs.linearb.io/)
- [Deno Documentation](https://deno.land/manual)

## 🆘 Support

Questions? Issues?

1. Check the documentation
2. Review the code comments
3. Check Slack/Anthropic/LinearB status pages
4. Open an issue on GitHub

---

Built with ❤️ using Deno, TypeScript, Claude AI, and LinearB
