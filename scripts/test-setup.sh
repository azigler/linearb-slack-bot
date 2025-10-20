#!/bin/bash

# Test setup script - verifies everything is configured correctly

echo "🧪 LinearB Slack AI Bot - Setup Verification"
echo "=============================================="
echo ""

ERRORS=0

# Check Deno
echo -n "Checking Deno installation... "
if command -v deno &> /dev/null; then
    VERSION=$(deno --version | head -n 1)
    echo "✅ $VERSION"
else
    echo "❌ Deno not found!"
    ERRORS=$((ERRORS+1))
fi

# Check .env file
echo -n "Checking .env file... "
if [ -f .env ]; then
    echo "✅ Found"
else
    echo "❌ Not found!"
    echo "   Run: cp env-template.txt .env"
    ERRORS=$((ERRORS+1))
fi

# Load environment if it exists
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs 2>/dev/null)
fi

# Check required variables
echo ""
echo "Environment Variables:"
echo "----------------------"

check_var() {
    VAR_NAME=$1
    VAR_VALUE=${!VAR_NAME}
    echo -n "  $VAR_NAME... "
    
    if [ -z "$VAR_VALUE" ]; then
        echo "❌ Not set"
        ERRORS=$((ERRORS+1))
    elif [[ "$VAR_VALUE" == "your-"* ]] || [[ "$VAR_VALUE" == "xoxb-your"* ]] || [[ "$VAR_VALUE" == "xapp-your"* ]]; then
        echo "⚠️  Still has placeholder value"
        ERRORS=$((ERRORS+1))
    else
        # Show first/last chars for security
        LEN=${#VAR_VALUE}
        if [ $LEN -gt 10 ]; then
            PREVIEW="${VAR_VALUE:0:4}...${VAR_VALUE: -4}"
        else
            PREVIEW="***"
        fi
        echo "✅ Set ($PREVIEW)"
    fi
}

check_var "SLACK_BOT_TOKEN"
check_var "SLACK_APP_TOKEN"
check_var "SLACK_SIGNING_SECRET"
check_var "ANTHROPIC_API_KEY"
check_var "LINEARB_API_KEY"
check_var "LINEARB_ORG_ID"

# Check file structure
echo ""
echo "File Structure:"
echo "---------------"

check_file() {
    FILE=$1
    echo -n "  $FILE... "
    if [ -f "$FILE" ]; then
        echo "✅"
    else
        echo "❌ Missing!"
        ERRORS=$((ERRORS+1))
    fi
}

check_file "main.ts"
check_file "deno.json"
check_file "manifest.json"
check_file "ai/claude_client.ts"
check_file "ai/prompts.ts"
check_file "linearb/mcp_client.ts"
check_file "slack_handlers/commands.ts"
check_file "slack_handlers/mentions.ts"

# Test Deno cache
echo ""
echo -n "Testing dependency resolution... "
if deno cache --quiet main.ts 2>/dev/null; then
    echo "✅ Dependencies cached"
else
    echo "⚠️  Some dependencies may need network access"
fi

# Summary
echo ""
echo "=============================================="
if [ $ERRORS -eq 0 ]; then
    echo "✅ All checks passed!"
    echo ""
    echo "Ready to start! Run:"
    echo "  export \$(cat .env | xargs) && deno task start"
else
    echo "❌ Found $ERRORS issue(s)"
    echo ""
    echo "Fix the issues above and run this script again."
fi
echo ""

