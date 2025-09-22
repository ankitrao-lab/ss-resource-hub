const { App, ExpressReceiver } = require('@slack/bolt');
const axios = require('axios');
const cron = require('node-cron');
const moment = require('moment');
require('dotenv').config();

// Initialize Express receiver for Event Subscriptions
const receiver = new ExpressReceiver({
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  endpoints: '/slack/events'
});

// Initialize Slack app
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  receiver: receiver,
  processBeforeResponse: true
});

// Google Sheets Configuration
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const SPREADSHEET_ID = process.env.SPREADSHEET_ID || '1HhDdL_wScUXLxYiwCoMx4auNkl_3svENooMkPr-Xx0Q';
const SHEETS_BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

// Sheet names from your configuration
const SHEET_NAMES = {
  SP_CURRENT: '[Q2\'25 Onwards] SS S&P Projects',
  SOLUTIONS_CURRENT: '[Q2\'25 Onwards] SS Solutions Projects',
  SP_FUTURE: '[Q3\'25 Onwards] SS S&P Projects', 
  SOLUTIONS_FUTURE: '[Q3\'25 Onwards] SS Solutions Projects',
  OVERVIEW: 'SSBU Overview'
};

// Column mappings
const COLUMNS = {
  PRIORITY: 0,
  PROJECT_NAME: 1,
  DESCRIPTION: 2,
  STATUS: 6,
  PROGRESS: 7,
  COMPONENT: 8,
  PRIMARY_PIC: 11,
  SECONDARY_PIC: 12,
  START_DATE: 13,
  END_DATE: 14,
  LINKS: 15,
  LAST_UPDATED: 5
};

// ==================== GOOGLE SHEETS FUNCTIONS ====================

async function fetchSheetData(sheetName) {
  try {
    const encodedSheetName = encodeURIComponent(sheetName);
    const url = `${SHEETS_BASE_URL}/${SPREADSHEET_ID}/values/${encodedSheetName}?key=${GOOGLE_API_KEY}`;
    
    const response = await axios.get(url);
    return response.data.values || [];
  } catch (error) {
    console.error(`Error fetching sheet ${sheetName}:`, error.message);
    throw error;
  }
}

async function getAllProjectData() {
  try {
    const [spCurrent, solutionsCurrent] = await Promise.all([
      fetchSheetData(SHEET_NAMES.SP_CURRENT),
      fetchSheetData(SHEET_NAMES.SOLUTIONS_CURRENT)
    ]);

    return {
      spProjects: processProjectData(spCurrent, 'S&P'),
      solutionsProjects: processProjectData(solutionsCurrent, 'Solutions')
    };
  } catch (error) {
    console.error('Error fetching all project data:', error);
    throw error;
  }
}

function processProjectData(rawData, teamName) {
  if (!rawData || rawData.length < 2) return [];

  const projects = [];
  
  for (let i = 1; i < rawData.length; i++) {
    const row = rawData[i];
    
    if (!row || !row[COLUMNS.PROJECT_NAME]) continue;

    const project = {
      team: teamName,
      priority: row[COLUMNS.PRIORITY]?.trim() || '',
      name: row[COLUMNS.PROJECT_NAME]?.trim() || '',
      description: row[COLUMNS.DESCRIPTION]?.trim() || '',
      status: row[COLUMNS.STATUS]?.trim() || '',
      progress: parseProgress(row[COLUMNS.PROGRESS]),
      component: row[COLUMNS.COMPONENT]?.trim() || '',
      primaryPic: row[COLUMNS.PRIMARY_PIC]?.trim() || '',
      secondaryPic: row[COLUMNS.SECONDARY_PIC]?.trim() || '',
      startDate: row[COLUMNS.START_DATE]?.trim() || '',
      endDate: row[COLUMNS.END_DATE]?.trim() || '',
      links: row[COLUMNS.LINKS]?.trim() || '',
      lastUpdated: row[COLUMNS.LAST_UPDATED]?.trim() || ''
    };

    project.isOverdue = isProjectOverdue(project);
    project.isUrgent = isProjectUrgent(project);
    
    projects.push(project);
  }

  return projects;
}

function parseProgress(value) {
  if (!value) return 0;
  const num = parseFloat(String(value).replace('%', ''));
  return isNaN(num) ? 0 : Math.min(Math.max(num, 0), 100);
}

function isProjectOverdue(project) {
  if (!project.endDate || project.status === 'Completed') return false;
  
  const today = moment();
  const endDate = moment(project.endDate);
  
  return endDate.isBefore(today, 'day');
}

function isProjectUrgent(project) {
  return (project.status === 'At Risk' || 
          project.status === 'Need Help' || 
          project.status === 'Delayed' ||
          project.isOverdue) && 
         project.status !== 'Completed';
}

// ==================== SLACK MESSAGE FORMATTERS ====================

function formatProjectSummary(data) {
  const allProjects = [...data.spProjects, ...data.solutionsProjects];
  const stats = generateStats(allProjects);
  
  return {
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "📊 SSBU Project Dashboard Summary"
        }
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Total Projects:* ${stats.total}`
          },
          {
            type: "mrkdwn", 
            text: `*On Track:* ${stats.onTrack} (${Math.round(stats.onTrack/stats.total*100)}%)`
          },
          {
            type: "mrkdwn",
            text: `*At Risk:* ${stats.atRisk}`
          },
          {
            type: "mrkdwn",
            text: `*Delayed:* ${stats.delayed}`
          }
        ]
      },
      {
        type: "divider"
      }
    ]
  };
}

function formatUrgentProjects(data) {
  const allProjects = [...data.spProjects, ...data.solutionsProjects];
  const urgentProjects = allProjects.filter(p => isProjectUrgent(p)).slice(0, 5);

  if (urgentProjects.length === 0) {
    return {
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "🎉 *No urgent issues* - all projects are on track!"
          }
        }
      ]
    };
  }

  const blocks = [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: "🚨 Projects Needing Attention"
      }
    }
  ];

  urgentProjects.forEach(project => {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*${project.name}*\n` +
              `Status: ${project.status}\n` +
              `PIC: ${project.primaryPic}\n` +
              `Team: ${project.team}${project.isOverdue ? ' | ⏰ OVERDUE' : ''}`
      }
    });
  });

  return { blocks };
}

function formatTeamProjects(teamName, projects) {
  const teamProjects = projects.filter(p => p.team === teamName);
  
  if (teamProjects.length === 0) {
    return {
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `No projects found for ${teamName} team.`
          }
        }
      ]
    };
  }

  const blocks = [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: `📋 ${teamName} Team Projects`
      }
    }
  ];

  teamProjects.slice(0, 10).forEach(project => {
    const statusEmoji = getStatusEmoji(project.status);
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `${statusEmoji} *${project.name}*\n` +
              `Status: ${project.status} | Progress: ${project.progress}%\n` +
              `PIC: ${project.primaryPic} | Priority: ${project.priority}`
      }
    });
  });

  return { blocks };
}

function getStatusEmoji(status) {
  const emojiMap = {
    'Completed': '✅',
    'Ongoing': '🟢', 
    'At Risk': '🟡',
    'Need Help': '🟡',
    'Delayed': '🔴',
    'Paused': '⏸️',
    'Planning': '📋'
  };
  return emojiMap[status] || '⚪';
}

function generateStats(projects) {
  const stats = {
    total: projects.length,
    onTrack: 0,
    atRisk: 0,
    delayed: 0,
    completed: 0
  };

  projects.forEach(project => {
    switch (project.status) {
      case 'Ongoing':
      case 'Planning':
        stats.onTrack++;
        break;
      case 'At Risk':
      case 'Need Help':
        stats.atRisk++;
        break;
      case 'Delayed':
      case 'Paused':
        stats.delayed++;
        break;
      case 'Completed':
        stats.completed++;
        break;
    }
  });

  return stats;
}

// ==================== SLACK BOT COMMANDS ====================

// Handle bot mentions
app.event('app_mention', async ({ event, client, say }) => {
  console.log('Bot mentioned:', event.text);
  
  const text = event.text.toLowerCase();
  
  try {
    if (text.includes('status') || text.includes('summary')) {
      await say("📊 Getting project status...");
      const data = await getAllProjectData();
      await client.chat.postMessage({
        channel: event.channel,
        ...formatProjectSummary(data)
      });
    }
    else if (text.includes('urgent') || text.includes('alert')) {
      await say("🚨 Checking for urgent projects...");
      const data = await getAllProjectData();
      await client.chat.postMessage({
        channel: event.channel,
        ...formatUrgentProjects(data)
      });
    }
    else if (text.includes('s&p') || text.includes('strategy')) {
      await say("📋 Getting S&P team projects...");
      const data = await getAllProjectData();
      const allProjects = [...data.spProjects, ...data.solutionsProjects];
      await client.chat.postMessage({
        channel: event.channel,
        ...formatTeamProjects('S&P', allProjects)
      });
    }
    else if (text.includes('solutions')) {
      await say("🔧 Getting Solutions team projects...");
      const data = await getAllProjectData();
      const allProjects = [...data.spProjects, ...data.solutionsProjects];
      await client.chat.postMessage({
        channel: event.channel,
        ...formatTeamProjects('Solutions', allProjects)
      });
    }
    else if (text.includes('help')) {
      await client.chat.postMessage({
        channel: event.channel,
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*🤖 SSBU Project Tracker Bot Commands:*\n\n" +
                    "• `@bot status` or `@bot summary` - Overall project status\n" +
                    "• `@bot urgent` or `@bot alerts` - Projects needing attention\n" +
                    "• `@bot s&p` or `@bot strategy` - S&P team projects\n" +
                    "• `@bot solutions` - Solutions team projects\n" +
                    "• `@bot help` - Show this help message"
            }
          }
        ]
      });
    }
    else {
      await say("👋 Hi! I can help you track SSBU projects. Try `@bot help` to see available commands!");
    }
  } catch (error) {
    console.error('Error processing mention:', error);
    await say("❌ Sorry, I encountered an error accessing the project data. Please check if the Google Sheets API is configured correctly.");
  }
});

// ==================== SCHEDULED UPDATES ====================

// Weekly project summary (every Friday at 2 PM)
cron.schedule('0 14 * * 5', async () => {
  console.log('Sending weekly project summary...');
  
  try {
    const data = await getAllProjectData();
    const allProjects = [...data.spProjects, ...data.solutionsProjects];
    const urgentProjects = allProjects.filter(p => isProjectUrgent(p));
    
    const message = {
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "📅 Weekly Project Summary"
          }
        },
        ...formatProjectSummary(data).blocks.slice(1),
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: urgentProjects.length > 0 ? 
              `⚠️ *${urgentProjects.length} projects need attention this week*` :
              "🎉 *All projects are on track this week!*"
          }
        }
      ]
    };

    // Send to your project updates channel
    const channel = process.env.SLACK_CHANNEL || '#project-updates';
    await app.client.chat.postMessage({
      channel: channel,
      ...message
    });
    
  } catch (error) {
    console.error('Error sending weekly summary:', error);
  }
}, {
  timezone: "Asia/Singapore" // Adjust to your timezone
});

// ==================== HEALTH CHECK ====================

// Add health check endpoint
receiver.router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    sheets_configured: !!GOOGLE_API_KEY,
    spreadsheet_id: SPREADSHEET_ID
  });
});

// Add root endpoint
receiver.router.get('/', (req, res) => {
  res.json({ 
    message: 'SSBU Project Tracker Slack Bot',
    status: 'running',
    endpoints: {
      events: '/slack/events',
      health: '/health'
    }
  });
});

// ==================== START SERVER ====================

(async () => {
  const port = process.env.PORT || 3000;
  
  try {
    await app.start(port);
    console.log(`⚡️ SSBU Project Tracker Bot is running on port ${port}!`);
    console.log(`📊 Google Sheets integration: ${GOOGLE_API_KEY ? '✅ Configured' : '❌ Not configured'}`);
    console.log(`🔗 Event Subscriptions URL: ${process.env.BASE_URL || 'http://localhost:' + port}/slack/events`);
  } catch (error) {
    console.error('❌ Error starting the bot:', error);
  }
})();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});
