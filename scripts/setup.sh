#!/bin/bash

# Setup script for LinearB Slack AI Bot

set -e

echo "🚀 LinearB Slack AI Bot Setup"
echo "================================"
echo ""

# Check if Deno is installed
if ! command -v deno &> /dev/null; then
    echo "❌ Deno is not installed!"
    echo "Install it with: curl -fsSL https://deno.land/install.sh | sh"
    exit 1
fi

echo "✅ Deno is installed: $(deno --version | head -n 1)"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  No .env file found. Creating from template..."
    cp env-template.txt .env
    echo "✅ Created .env file"
    echo ""
    echo "📝 Please edit .env and add your credentials:"
    echo "   - Slack tokens (bot token, app token, signing secret)"
    echo "   - Anthropic API key"
    echo "   - LinearB credentials"
    echo ""
    echo "Then run this script again."
    exit 0
fi

echo "✅ .env file found"
echo ""

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Check required variables
MISSING=""

if [ -z "$SLACK_BOT_TOKEN" ]; then
    MISSING="${MISSING}\n  - SLACK_BOT_TOKEN"
fi

if [ -z "$SLACK_APP_TOKEN" ]; then
    MISSING="${MISSING}\n  - SLACK_APP_TOKEN"
fi

if [ -z "$SLACK_SIGNING_SECRET" ]; then
    MISSING="${MISSING}\n  - SLACK_SIGNING_SECRET"
fi

if [ -z "$ANTHROPIC_API_KEY" ]; then
    MISSING="${MISSING}\n  - ANTHROPIC_API_KEY"
fi

if [ -n "$MISSING" ]; then
    echo "❌ Missing required environment variables:"
    echo -e "$MISSING"
    echo ""
    echo "Please edit .env and add these values"
    exit 1
fi

echo "✅ All required environment variables are set"
echo ""

# Cache dependencies
echo "📦 Caching dependencies..."
deno cache main.ts
echo "✅ Dependencies cached"
echo ""

echo "🎉 Setup complete!"
echo ""
echo "To start the bot, run:"
echo "  export \$(cat .env | xargs) && deno task start"
echo ""
echo "Or for development mode with auto-reload:"
echo "  export \$(cat .env | xargs) && deno task dev"
echo ""

