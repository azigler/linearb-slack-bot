#!/bin/bash
# Simple startup script that loads .env and starts the bot

set -e

if [ ! -f .env ]; then
  echo "❌ .env file not found!"
  echo "Copy env-template.txt to .env and fill in your credentials"
  exit 1
fi

echo "🚀 Starting LinearB Slack AI Bot..."
echo ""

# Export environment variables from .env
export $(cat .env | grep -v '^#' | xargs)

# Start the bot
deno task start

