# 🎯 START HERE

Welcome to your LinearB Slack AI Bot! This guide will get you from zero to running in just a few minutes.

## ✅ Pre-Flight Checklist

Before starting, make sure you have:

- [ ] Deno installed on your machine
- [ ] A Slack workspace where you can install apps
- [ ] An Anthropic account with API access
- [ ] A LinearB account with your org ID

Don't have these? See [Prerequisites](#prerequisites) below.

## 🚀 Quick Start (Choose Your Path)

### Path A: I Want to Run This NOW (5 minutes)

👉 **Follow [QUICKSTART.md](QUICKSTART.md)**

This is the fastest way to get running locally for testing.

### Path B: I Want to Understand Everything (15 minutes)

👉 **Follow [SETUP.md](SETUP.md)**

This provides detailed explanations of each step and troubleshooting.

### Path C: I Want to Deploy to Production (30 minutes)

👉 **Follow [DEPLOYMENT.md](DEPLOYMENT.md)**

Choose from multiple deployment options (Deno Deploy, Docker, VPS, etc.)

## 📋 What You'll Do

No matter which path you choose, here's the basic flow:

```
1. Create Slack App          → Use manifest.json
2. Get API Credentials       → From Slack, Anthropic, LinearB
3. Configure Environment     → Create .env file
4. Run the Bot              → deno task start
5. Test in Slack            → Ask questions!
```

## 🎯 Your First 5 Commands to Run

```bash
# 1. Verify Deno is installed
deno --version

# 2. Create your .env file
cp env-template.txt .env
# Then edit .env with your actual credentials

# 3. Test your setup
./scripts/test-setup.sh

# 4. Load environment and start
export $(cat .env | xargs)
deno task start

# 5. In Slack, test the bot
/ask-linearb What's our cycle time this month?
```

## 📚 Documentation Overview

| File | Purpose | When to Read |
|------|---------|-------------|
| **QUICKSTART.md** | 5-minute setup | Starting out |
| **SETUP.md** | Detailed setup | Need help |
| **DEPLOYMENT.md** | Production deployment | Going live |
| **README.md** | Complete reference | Understanding the code |
| **PROJECT-SUMMARY.md** | Architecture overview | Learning how it works |

## 🎓 What This Bot Does

Ask questions in plain English, get instant answers about your engineering metrics:

**Example Questions:**

- "What's our average cycle time this month?"
- "Show me PRs waiting for review"
- "How many deployments did we have last week?"
- "Which team has the best cycle time?"
- "How does our review time compare to benchmarks?"

**Interaction Methods:**

- `/ask-linearb <question>` - Slash command
- `@LinearB AI <question>` - Mention in channels
- Direct message the bot - Private conversations

## 🏗️ Project Structure

```
linearb-slack-bot/
├── 📄 START-HERE.md         ← You are here
├── 📄 QUICKSTART.md          ← 5-minute setup
├── 📄 SETUP.md               ← Detailed setup
├── 📄 DEPLOYMENT.md          ← Production deployment
├── 📄 README.md              ← Complete documentation
├── 📄 PROJECT-SUMMARY.md     ← Architecture overview
│
├── main.ts                   ← App entry point
├── deno.json                 ← Deno configuration
├── manifest.json             ← Slack app config
├── env-template.txt          ← Copy to .env
│
├── ai/                       ← Claude AI integration
├── linearb/                  ← LinearB MCP client
├── slack_handlers/           ← Slack event handlers
└── scripts/                  ← Helper scripts
```

## 🆘 Common Issues

### "Deno not found"

```bash
# Install Deno
curl -fsSL https://deno.land/install.sh | sh

# Add to PATH (add to ~/.zshrc or ~/.bashrc)
export PATH="$HOME/.deno/bin:$PATH"
```

### "Missing environment variables"

```bash
# Make sure to export before running
export $(cat .env | xargs)
deno task start
```

### Bot doesn't respond in Slack

- Check Socket Mode is enabled (Slack app settings)
- Verify bot is installed to your workspace
- Make sure all tokens in .env are correct

### "Cannot find module" errors

- This is normal on first run
- Deno downloads dependencies automatically
- Just wait a moment for initial cache

## 🧪 Test Your Setup

Run the verification script:

```bash
./scripts/test-setup.sh
```

This checks:

- ✅ Deno installation
- ✅ Required files exist
- ✅ Environment variables are set
- ✅ Dependencies can be cached

## 🎯 Next Steps

Once you have it running:

1. **Test it out** - Try the example questions
2. **Customize it** - Edit prompts in `ai/prompts.ts`
3. **Deploy it** - See DEPLOYMENT.md for options
4. **Extend it** - Add more features!

## 🤝 Need Help?

- 📖 Read the docs (SETUP.md for detailed help)
- 🔍 Check the error messages carefully
- 🧪 Run `./scripts/test-setup.sh` to diagnose issues
- 🌐 Check status pages:
  - <https://status.slack.com/>
  - <https://status.anthropic.com/>

## Prerequisites

### Install Deno

**macOS/Linux:**

```bash
curl -fsSL https://deno.land/install.sh | sh
```

**Windows:**

```powershell
irm https://deno.land/install.ps1 | iex
```

**Homebrew:**

```bash
brew install deno
```

### Get Anthropic API Key

1. Go to <https://console.anthropic.com/>
2. Sign up or log in
3. Navigate to API Keys
4. Create a new key
5. Copy it (starts with `sk-ant-`)

### Get LinearB Access

1. Log into your LinearB account
2. Go to Settings → API
3. Generate or copy your API key
4. Note your Organization ID

### Set Up Slack Workspace

If you don't have a workspace:

1. Go to <https://slack.com/create>
2. Follow the steps to create a workspace
3. You'll be the admin and can install apps

---

## 🚀 Ready to Go?

Choose your path above and let's get started!

**Recommended:** Start with [QUICKSTART.md](QUICKSTART.md) to get running fast, then read the other docs to understand how everything works.

---

**Questions?** Everything you need is in the docs. Start with QUICKSTART.md!
