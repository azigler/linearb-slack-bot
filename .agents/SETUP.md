# Quick Setup Guide

Follow these steps to get your LinearB Slack AI Bot running in minutes!

## Step 1: Install Deno

```bash
# macOS/Linux
curl -fsSL https://deno.land/install.sh | sh

# Add to your PATH (usually auto-added)
export PATH="$HOME/.deno/bin:$PATH"
```

## Step 2: Create Your Slack App

1. Go to <https://api.slack.com/apps>
2. Click **"Create New App"** → **"From a manifest"**
3. Select your workspace
4. Copy and paste the **entire contents** of `manifest.json` from this repo
5. Click **"Create"**
6. Click **"Install to Workspace"** → **"Allow"**

## Step 3: Get Your Credentials

### Slack Tokens

From your app configuration page at <https://api.slack.com/apps>:

**Bot Token:**

- Go to **"OAuth & Permissions"** (left sidebar)
- Copy the **"Bot User OAuth Token"** (starts with `xoxb-`)

**App Token:**

- Go to **"Basic Information"** (left sidebar)
- Scroll to **"App-Level Tokens"**
- Click **"Generate Token and Scopes"**
- Name it "socket-token"
- Add the scope: `connections:write`
- Click **"Generate"**
- Copy the token (starts with `xapp-`)

**Signing Secret:**

- Still in **"Basic Information"**
- Scroll to **"App Credentials"**
- Copy the **"Signing Secret"**

### Anthropic API Key

1. Go to <https://console.anthropic.com/>
2. Sign up or log in
3. Go to **"API Keys"**
4. Click **"Create Key"**
5. Copy the key (starts with `sk-ant-`)

### LinearB Credentials

1. Log into your LinearB account
2. Go to **Settings** → **API Keys**
3. Generate or copy your API key
4. Note your Organization ID (usually found in settings)

## Step 4: Configure Environment

Create a `.env` file in the project root:

```bash
cp env-template.txt .env
```

Edit `.env` and fill in your credentials.

## Step 5: Load Environment and Run

```bash
# Load the environment variables
export $(cat .env | xargs)

# Start the bot
deno task start
```

You should see:

```
⚡️ LinearB AI Bot is running!
📊 Connected to LinearB
🤖 Claude AI ready
💬 Slack Socket Mode active

✨ Ready to answer questions about engineering metrics!
```

## Step 6: Test It Out

In Slack, try these:

1. **Slash Command**: `/ask-linearb What's our cycle time?`
2. **Mention in a channel**: `@LinearB AI Show me our deployment frequency`
3. **Direct Message**: Open a DM with the bot and ask: `How many PRs were merged last week?`

## Troubleshooting

### "Missing required Slack environment variables"

- Make sure you exported the variables: `export $(cat .env | xargs)`
- Check that `.env` has all tokens filled in correctly

### "Permission denied" error

- Make sure the bot is installed in your workspace
- Reinstall from OAuth & Permissions page if needed

### Bot doesn't respond

- Check that Socket Mode is enabled (Basic Information → Socket Mode)
- Verify the app-level token has `connections:write` scope
- Try regenerating the app-level token

### "Anthropic API error"

- Verify your API key is correct
- Check you have available credits in your Anthropic account
- Make sure the key has the correct permissions

## Next Steps

Once it's working:

1. Invite the bot to channels where your team discusses metrics
2. Try various questions to see what insights you can get
3. Customize the prompts in `ai/prompts.ts` for your use case
4. Add more LinearB API integrations in `linearb/mcp_client.ts`

## Example Questions

- "What's our average cycle time this month?"
- "Show me PRs waiting for review"
- "How many deployments did we have last week?"
- "What's our deployment frequency compared to industry benchmarks?"
- "Show me incidents from the past 7 days"
- "Which team has the best cycle time?"
- "How does our review time compare to last month?"

Happy analyzing! 📊✨
