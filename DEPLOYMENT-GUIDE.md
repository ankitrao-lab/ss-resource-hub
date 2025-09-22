# 🚀 Complete Deployment Guide for SSBU Slack Bot

**Follow these steps exactly to get your Event Subscriptions URL**

---

## 📋 Pre-Requirements

- ✅ **Slack Bot Token** (from earlier setup)
- ✅ **Google API Key** (from earlier setup)  
- ✅ **GitHub account** (free)
- ✅ **5 minutes** of your time

---

## 🎯 Step 1: Prepare Your Code

### 1.1 Create .env file
```bash
# In your slack-bot-server folder, create .env file:
cp env-template.txt .env
```

### 1.2 Edit .env file
Replace with your actual values:
```
SLACK_BOT_TOKEN=xoxb-1234567890-1234567890123-abcdefghijklmnopqrstuvwx
SLACK_SIGNING_SECRET=abcdef1234567890abcdef1234567890
GOOGLE_API_KEY=AIzaSyDchDTdsKWkr1fnhjzjH6yC3Wo1jyPfziE
SPREADSHEET_ID=1HhDdL_wScUXLxYiwCoMx4auNkl_3svENooMkPr-Xx0Q
SLACK_CHANNEL=#project-updates
```

**How to find your tokens:**
- **Bot Token**: https://api.slack.com/apps → Your App → OAuth & Permissions
- **Signing Secret**: https://api.slack.com/apps → Your App → Basic Information

---

## 🌐 Step 2: Deploy to Vercel (Easiest)

### 2.1 Push to GitHub
```bash
# In your slack-bot-server folder:
git init
git add .
git commit -m "Initial SSBU Slack bot"

# Create repository on GitHub.com, then:
git remote add origin https://github.com/yourusername/ssbu-slack-bot.git
git push -u origin main
```

### 2.2 Deploy on Vercel
1. **Go to**: https://vercel.com/new
2. **Sign in** with GitHub
3. **Import** your repository
4. **Add Environment Variables**:
   - Click "Environment Variables"
   - Add each variable from your .env file
   - **Don't include** the `.env` file itself in your repository

### 2.3 Get Your Public URL
After deployment, you'll get a URL like:
```
https://ssbu-slack-bot-abc123.vercel.app
```

**Your Event Subscriptions URL will be:**
```
https://ssbu-slack-bot-abc123.vercel.app/slack/events
```

---

## 📱 Step 3: Configure Slack Event Subscriptions

### 3.1 Go to Slack App Settings
1. **Go to**: https://api.slack.com/apps
2. **Select your app** (Project Tracker Bot)

### 3.2 Enable Event Subscriptions
1. **Click**: "Event Subscriptions" (left sidebar)
2. **Toggle**: "Enable Events" to ON
3. **Request URL**: Enter your URL:
   ```
   https://your-app-name.vercel.app/slack/events
   ```
4. **Wait for verification** ✅ (should show "Verified")

### 3.3 Subscribe to Bot Events
1. **Scroll down** to "Subscribe to bot events"
2. **Click**: "Add Bot User Event"
3. **Select**: `app_mention`
4. **Click**: "Save Changes"

### 3.4 Reinstall Your App
1. **Go to**: "Install App" (left sidebar)
2. **Click**: "Reinstall to Workspace"
3. **Allow** permissions

---

## ✅ Step 4: Test Your Bot

### 4.1 Basic Test
In your Slack channel:
```
@Project Tracker Bot help
```

**Expected Response**: Bot shows help menu

### 4.2 Data Test
```
@Project Tracker Bot status
```

**Expected Response**: Project summary with real data

### 4.3 Health Check
Visit in browser:
```
https://your-app-name.vercel.app/health
```

**Expected Response**:
```json
{
  "status": "ok",
  "sheets_configured": true,
  "spreadsheet_id": "1HhDdL_wScUXLxYiwCoMx4auNkl_3svENooMkPr-Xx0Q"
}
```

---

## 🚨 Troubleshooting

### ❌ "URL verification failed"
**Fix**: Check your SLACK_SIGNING_SECRET in environment variables

### ❌ "Bot not responding"
**Fix**: 
1. Make sure bot is added to your channel: `/invite @Project Tracker Bot`
2. Check your SLACK_BOT_TOKEN is correct

### ❌ "Google Sheets API error"
**Fix**: Your Google API key needs billing enabled (even for free usage)

### ❌ "Deployment failed"
**Fix**: 
1. Check all environment variables are set
2. Make sure package.json is correct
3. Try redeploying

---

## 🎯 Alternative Deployment Options

### Option B: Railway
1. **Go to**: https://railway.app/new
2. **Connect GitHub** repository
3. **Add environment variables**
4. **Deploy** - get URL like `https://yourbot.up.railway.app`

### Option C: Heroku
1. **Install Heroku CLI**
2. **Create app**: `heroku create your-ssbu-bot`
3. **Set config**: `heroku config:set SLACK_BOT_TOKEN=xoxb-your-token`
4. **Deploy**: `git push heroku main`
5. **Get URL**: `https://your-ssbu-bot.herokuapp.com`

---

## 🎉 Success Checklist

- [ ] **Repository created** and pushed to GitHub
- [ ] **App deployed** to Vercel/Railway/Heroku  
- [ ] **Environment variables** configured
- [ ] **Public URL** accessible at `/health`
- [ ] **Event Subscriptions** configured in Slack
- [ ] **Bot responds** to `@bot help` in Slack
- [ ] **Project data** loads with `@bot status`

---

## 📊 What Your Bot Can Do Now

### Commands Available:
```
@Project Tracker Bot status      # Overall project summary
@Project Tracker Bot urgent      # Projects needing attention
@Project Tracker Bot s&p         # S&P team projects  
@Project Tracker Bot solutions   # Solutions team projects
@Project Tracker Bot help        # Show all commands
```

### Automated Features:
- **Weekly summaries** every Friday at 2 PM
- **Real-time Google Sheets** data access
- **Professional formatting** with Slack blocks
- **Error handling** for API issues

---

## 🔄 Making Changes

1. **Update your code** locally
2. **Push to GitHub**: `git push`
3. **Auto-deploys** on Vercel (or redeploy on other platforms)
4. **No downtime** - seamless updates

---

## 🎯 Your Event Subscriptions URL

**Final URL Format:**
```
https://YOUR-APP-NAME.vercel.app/slack/events
```

**Replace YOUR-APP-NAME** with your actual Vercel/Railway/Heroku app name.

**This is the URL you need for Slack Event Subscriptions!** 🚀

---

**Need help?** Check the troubleshooting section above or the main README.md file!
