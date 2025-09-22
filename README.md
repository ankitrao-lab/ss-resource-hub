# SSBU Project Tracker Slack Bot

A complete Slack bot that integrates with Google Sheets to provide real-time project tracking and updates.

## 🌟 Features

- **Real-time project status** from Google Sheets
- **Smart slash commands** (@bot status, @bot urgent, etc.)
- **Weekly automated summaries** (every Friday)
- **Team-specific views** (S&P and Solutions teams)
- **Urgent project alerts**
- **Beautiful formatted messages** with Slack blocks

## 🚀 Quick Setup (10 minutes)

### Step 1: Get Your Slack Tokens

1. **Go to**: https://api.slack.com/apps
2. **Find your existing app** (Project Tracker Bot)
3. **Get Bot Token**:
   - Go to "OAuth & Permissions"
   - Copy "Bot User OAuth Token" (starts with `xoxb-`)
4. **Get Signing Secret**:
   - Go to "Basic Information" 
   - Copy "Signing Secret"

### Step 2: Configure Environment

1. **Copy `env-template.txt` to `.env`**
2. **Fill in your values**:
```bash
SLACK_BOT_TOKEN=xoxb-your-actual-bot-token
SLACK_SIGNING_SECRET=your-actual-signing-secret
GOOGLE_API_KEY=AIzaSyDchDTdsKWkr1fnhjzjH6yC3Wo1jyPfziE
SPREADSHEET_ID=1HhDdL_wScUXLxYiwCoMx4auNkl_3svENooMkPr-Xx0Q
SLACK_CHANNEL=#project-updates
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Test Locally

```bash
npm run dev
```

Your bot will run on `http://localhost:3000`

## 🌐 Deployment Options

### Option A: Vercel (Recommended)

1. **Push to GitHub**
2. **Go to**: https://vercel.com/new
3. **Import your repository**
4. **Add environment variables** in Vercel dashboard
5. **Deploy** - get public URL like: `https://yourbot.vercel.app`

### Option B: Heroku

1. **Install Heroku CLI**
2. **Create Heroku app**:
```bash
heroku create your-ssbu-bot
```
3. **Set environment variables**:
```bash
heroku config:set SLACK_BOT_TOKEN=xoxb-your-token
heroku config:set SLACK_SIGNING_SECRET=your-secret
heroku config:set GOOGLE_API_KEY=your-api-key
heroku config:set SPREADSHEET_ID=your-sheet-id
```
4. **Deploy**:
```bash
git push heroku main
```

### Option C: Railway

1. **Go to**: https://railway.app/
2. **Connect GitHub repository**
3. **Add environment variables**
4. **Deploy** - get public URL

## ⚙️ Configure Slack Event Subscriptions

**After deployment, you'll have a public URL. Now configure Slack:**

1. **Go to**: https://api.slack.com/apps
2. **Select your app** → **Event Subscriptions**
3. **Enable Events**: Toggle "On"
4. **Request URL**: `https://your-deployed-url.com/slack/events`
5. **Subscribe to Bot Events**:
   - `app_mention` - When someone mentions your bot
6. **Save Changes**
7. **Reinstall your app** to workspace

## 🤖 Bot Commands

Once deployed and configured:

### Basic Commands
- `@bot status` - Overall project summary
- `@bot urgent` - Projects needing attention  
- `@bot s&p` - S&P team projects
- `@bot solutions` - Solutions team projects
- `@bot help` - Show all commands

### Example Usage
```
@Project Tracker Bot status
@Project Tracker Bot urgent alerts
@Project Tracker Bot s&p team
```

## 📊 Automated Features

- **Weekly Summaries**: Every Friday at 2 PM (configurable)
- **Real-time Data**: Fetches live data from Google Sheets
- **Smart Formatting**: Professional Slack message blocks
- **Error Handling**: Graceful fallbacks for API issues

## 🔧 Customization

### Change Schedule
Edit the cron expression in `server.js`:
```javascript
// Weekly summary at 2 PM on Fridays
cron.schedule('0 14 * * 5', async () => { ... });

// Daily summary at 9 AM
cron.schedule('0 9 * * *', async () => { ... });
```

### Add New Commands
Add new event handlers:
```javascript
app.event('app_mention', async ({ event, say }) => {
  const text = event.text.toLowerCase();
  
  if (text.includes('your-new-command')) {
    // Your custom logic here
    await say("Custom response!");
  }
});
```

### Modify Message Format
Update the formatting functions:
- `formatProjectSummary()`
- `formatUrgentProjects()`
- `formatTeamProjects()`

## 🚨 Troubleshooting

### "url_verification failed"
- Check your Signing Secret is correct
- Make sure your server is publicly accessible

### "Bot not responding"
- Check bot token is valid
- Ensure bot is added to the channel
- Check server logs for errors

### "Google Sheets API errors"
- Verify API key has no restrictions
- Check spreadsheet is publicly viewable
- Ensure billing is enabled in Google Cloud

### "Weekly summaries not working"
- Check server timezone in cron job
- Verify SLACK_CHANNEL environment variable
- Check server is running 24/7 (not on free tier that sleeps)

## 📊 Health Monitoring

Check bot status:
- **Health Check**: `https://your-url.com/health`
- **Root Endpoint**: `https://your-url.com/`

## 🔒 Security

- ✅ **Request verification** with Slack signing secret
- ✅ **Environment variables** for sensitive data
- ✅ **Error handling** prevents data leaks
- ✅ **Rate limiting** built into Slack SDK

## 📈 Scaling

For high-volume usage:
- Add Redis for caching
- Implement request queuing
- Add database for persistence
- Set up monitoring/alerting

## 🆘 Support

**Common Issues:**
1. **Bot token issues**: Regenerate in Slack app settings
2. **Event subscription errors**: Check public URL accessibility  
3. **Google Sheets errors**: Verify API key permissions
4. **Deployment issues**: Check environment variables

**Debug Mode:**
Set `NODE_ENV=development` for detailed logs.

---

## 🎉 You're Ready!

Once deployed:
1. ✅ Your bot responds to mentions
2. ✅ Weekly summaries are automated  
3. ✅ Real-time Google Sheets data
4. ✅ Professional message formatting
5. ✅ Team-specific project views

**Test it**: `@YourBot status` in your Slack channel!
