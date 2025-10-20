# Deployment Guide

This guide covers various options for deploying your LinearB Slack AI Bot to production.

## Option 1: Deno Deploy (Recommended)

Deno Deploy is the easiest and most cost-effective option for Deno apps.

### Prerequisites

- GitHub account
- Deno Deploy account (free tier available)

### Steps

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/linearb-slack-bot.git
   git push -u origin main
   ```

2. **Connect to Deno Deploy**
   - Go to <https://dash.deno.com/>
   - Click "New Project"
   - Connect your GitHub account
   - Select your repository
   - Set the entry point to `main.ts`

3. **Configure Environment Variables**
   In the Deno Deploy dashboard:
   - Go to Settings → Environment Variables
   - Add all variables from your `.env` file:
     - `SLACK_BOT_TOKEN`
     - `SLACK_APP_TOKEN`
     - `SLACK_SIGNING_SECRET`
     - `ANTHROPIC_API_KEY`
     - `LINEARB_API_KEY`
     - `LINEARB_ORG_ID`

4. **Deploy**
   - Click "Deploy"
   - Your bot will be live in seconds!

### Benefits

- ✅ Free tier available
- ✅ Auto-scaling
- ✅ Global edge network
- ✅ Automatic HTTPS
- ✅ Zero configuration

## Option 2: Docker

Deploy using Docker on any cloud provider (AWS, GCP, Azure, DigitalOcean, etc.)

### Create Dockerfile

```dockerfile
FROM denoland/deno:alpine-1.40.0

WORKDIR /app

# Copy dependency files
COPY deno.json .
COPY main.ts .
COPY linearb/ linearb/
COPY ai/ ai/
COPY slack_handlers/ slack_handlers/

# Cache dependencies
RUN deno cache main.ts

# Run the bot
CMD ["deno", "run", "--allow-net", "--allow-env", "--allow-read", "main.ts"]
```

### Build and Run

```bash
# Build
docker build -t linearb-slack-bot .

# Run locally for testing
docker run -d \
  --env-file .env \
  --name linearb-bot \
  linearb-slack-bot

# Push to registry
docker tag linearb-slack-bot yourusername/linearb-slack-bot:latest
docker push yourusername/linearb-slack-bot:latest
```

### Deploy to Cloud

**AWS ECS:**

```bash
# Create task definition with your image
# Set environment variables in task definition
# Deploy to ECS cluster
```

**Google Cloud Run:**

```bash
gcloud run deploy linearb-slack-bot \
  --image yourusername/linearb-slack-bot:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

**Azure Container Instances:**

```bash
az container create \
  --resource-group myResourceGroup \
  --name linearb-slack-bot \
  --image yourusername/linearb-slack-bot:latest \
  --environment-variables \
    SLACK_BOT_TOKEN=xxx \
    SLACK_APP_TOKEN=xxx
```

## Option 3: VPS / Self-Hosted

Deploy on your own server or VPS (DigitalOcean, Linode, etc.)

### Using systemd (Linux)

1. **Install Deno on the server**

   ```bash
   curl -fsSL https://deno.land/install.sh | sh
   ```

2. **Clone your repository**

   ```bash
   git clone https://github.com/yourusername/linearb-slack-bot.git
   cd linearb-slack-bot
   ```

3. **Create systemd service**

   Create `/etc/systemd/system/linearb-bot.service`:

   ```ini
   [Unit]
   Description=LinearB Slack AI Bot
   After=network.target

   [Service]
   Type=simple
   User=ubuntu
   WorkingDirectory=/home/ubuntu/linearb-slack-bot
   Environment="SLACK_BOT_TOKEN=xoxb-your-token"
   Environment="SLACK_APP_TOKEN=xapp-your-token"
   Environment="SLACK_SIGNING_SECRET=your-secret"
   Environment="ANTHROPIC_API_KEY=sk-ant-your-key"
   Environment="LINEARB_API_KEY=your-key"
   Environment="LINEARB_ORG_ID=your-org-id"
   ExecStart=/home/ubuntu/.deno/bin/deno run --allow-net --allow-env --allow-read main.ts
   Restart=always
   RestartSec=10

   [Install]
   WantedBy=multi-user.target
   ```

4. **Enable and start the service**

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable linearb-bot
   sudo systemctl start linearb-bot
   sudo systemctl status linearb-bot
   ```

5. **View logs**

   ```bash
   sudo journalctl -u linearb-bot -f
   ```

### Using PM2 (Node.js process manager)

```bash
# Install PM2
npm install -g pm2

# Start the bot
pm2 start main.ts --interpreter="deno" --interpreter-args="run --allow-net --allow-env --allow-read"

# Save process list
pm2 save

# Set up PM2 to start on boot
pm2 startup
```

## Option 4: Railway

Railway offers simple deployment with automatic HTTPS and environment management.

1. Go to <https://railway.app/>
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Add environment variables in the Railway dashboard
5. Deploy!

## Option 5: Fly.io

Fly.io provides edge hosting with global deployment.

1. Install flyctl: `curl -L https://fly.io/install.sh | sh`
2. Login: `fly auth login`
3. Create `fly.toml`:

```toml
app = "linearb-slack-bot"
primary_region = "sjc"

[build]
  dockerfile = "Dockerfile"

[env]
  DENO_DIR = "/deno-dir"

[[services]]
  internal_port = 3000
  protocol = "tcp"

  [[services.ports]]
    port = 80
    handlers = ["http"]

  [[services.ports]]
    port = 443
    handlers = ["tls", "http"]
```

4. Deploy: `fly deploy`
5. Set secrets:

   ```bash
   fly secrets set SLACK_BOT_TOKEN=xxx
   fly secrets set SLACK_APP_TOKEN=xxx
   fly secrets set SLACK_SIGNING_SECRET=xxx
   fly secrets set ANTHROPIC_API_KEY=xxx
   fly secrets set LINEARB_API_KEY=xxx
   fly secrets set LINEARB_ORG_ID=xxx
   ```

## Monitoring & Maintenance

### Health Checks

Add a health check endpoint (optional for Socket Mode):

```typescript
// Add to main.ts
app.use(async ({ next }) => {
  await next();
});

// Add HTTP endpoint for health checks
Deno.serve({ port: 8080 }, () => {
  return new Response("OK", { status: 200 });
});
```

### Logging

The bot logs to stdout/stderr. Configure your hosting platform to collect logs:

- **Deno Deploy**: Built-in log viewer
- **Docker**: Use Docker logging drivers
- **Systemd**: View with `journalctl`
- **PM2**: View with `pm2 logs`

### Updates

To update your bot:

1. Push changes to GitHub
2. Your hosting platform will auto-deploy (if configured)
3. Or manually redeploy:
   - Deno Deploy: Automatic
   - Docker: Rebuild and redeploy
   - VPS: `git pull && systemctl restart linearb-bot`

## Security Best Practices

1. **Never commit secrets**: Always use environment variables
2. **Rotate tokens regularly**: Update Slack and API tokens periodically
3. **Use HTTPS**: Always enable SSL/TLS
4. **Limit permissions**: Only grant necessary Slack scopes
5. **Monitor usage**: Track API usage and set alerts
6. **Rate limiting**: Be aware of API rate limits

## Cost Estimates

| Platform | Cost | Notes |
|----------|------|-------|
| Deno Deploy | Free - $20/mo | Free tier: 100k requests/day |
| Railway | $5 - $20/mo | $5 for 500 hours |
| Fly.io | Free - $10/mo | Free tier available |
| DigitalOcean | $6/mo | Basic droplet |
| AWS ECS | $10 - $50/mo | Depends on usage |

## Troubleshooting Production Issues

### Bot stops responding

- Check service status
- Review logs for errors
- Verify environment variables are set
- Check API rate limits

### High latency

- Check server location vs Slack region
- Monitor API response times
- Consider using edge deployment

### Memory issues

- Monitor memory usage
- Restart service if needed
- Consider upgrading server tier

## Support

For production issues:

- Check the logs first
- Review [Slack API status](https://status.slack.com/)
- Check [Anthropic status](https://status.anthropic.com/)
- Open an issue on GitHub
