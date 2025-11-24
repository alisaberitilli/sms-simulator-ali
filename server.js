/**
 * SMS Simulator - ALI
 * A lightweight SMS testing server with real-time web dashboard
 *
 * Author: Ali Saberi (ali@utilli.com)
 * Version: 1.0.0
 * License: MIT
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3030;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Store SMS messages in memory
const messages = [];

// API endpoint to receive SMS
app.post('/api/sms', (req, res) => {
  const sms = {
    id: `sms-${Date.now()}`,
    ...req.body,
    timestamp: new Date().toISOString(),
    status: 'delivered'
  };

  messages.unshift(sms); // Add to beginning of array

  // Keep only last 100 messages
  if (messages.length > 100) {
    messages.pop();
  }

  console.log('📱 SMS Received:', {
    to: sms.to,
    from: sms.from,
    message: (sms.body || sms.message || '')?.substring(0, 50) + '...'
  });

  res.json({
    success: true,
    messageId: sms.id,
    message: 'SMS queued for delivery'
  });
});

// Get all messages
app.get('/api/messages', (req, res) => {
  res.json(messages);
});

// Get single message by ID
app.get('/api/messages/:id', (req, res) => {
  const message = messages.find(m => m.id === req.params.id);
  if (message) {
    res.json(message);
  } else {
    res.status(404).json({ error: 'Message not found' });
  }
});

// Clear all messages
app.delete('/api/messages', (req, res) => {
  const count = messages.length;
  messages.length = 0;
  console.log(`🗑️  Cleared ${count} messages`);
  res.json({ success: true, message: `All messages cleared (${count} total)` });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    messageCount: messages.length,
    timestamp: new Date().toISOString()
  });
});

// Web dashboard
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SMS Simulator - ALI</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
        }
        .container {
          background: white;
          border-radius: 12px;
          padding: 30px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 {
          color: #333;
          border-bottom: 3px solid #667eea;
          padding-bottom: 15px;
          margin-bottom: 20px;
          font-size: 2em;
        }
        .header-info {
          color: #666;
          font-size: 0.9em;
          margin-bottom: 20px;
        }
        .stats {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .stat-item {
          text-align: center;
        }
        .stat-value {
          font-size: 2em;
          font-weight: bold;
        }
        .stat-label {
          font-size: 0.9em;
          opacity: 0.9;
        }
        .message {
          background: white;
          border: 1px solid #e0e0e0;
          border-left: 4px solid #667eea;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 15px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          transition: all 0.3s;
        }
        .message:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          border-left-color: #764ba2;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid #e5e7eb;
        }
        .to {
          color: #667eea;
          font-weight: bold;
          font-size: 1.1em;
        }
        .from {
          color: #666;
          font-size: 0.9em;
          margin-top: 5px;
        }
        .timestamp {
          color: #999;
          font-size: 0.85em;
        }
        .body {
          margin-top: 12px;
          padding: 15px;
          background: #f9fafb;
          border-radius: 6px;
          white-space: pre-wrap;
          word-wrap: break-word;
          line-height: 1.6;
        }
        .controls {
          margin-bottom: 20px;
          display: flex;
          gap: 10px;
        }
        button {
          background: #667eea;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.3s;
        }
        button:hover {
          background: #764ba2;
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        }
        .clear-btn {
          background: #ef4444;
        }
        .clear-btn:hover {
          background: #dc2626;
        }
        .badge {
          display: inline-block;
          padding: 4px 12px;
          background: #10b981;
          color: white;
          border-radius: 12px;
          font-size: 0.75em;
          font-weight: 600;
          margin-left: 10px;
        }
        .no-messages {
          text-align: center;
          padding: 60px 20px;
          color: #999;
          background: #f9fafb;
          border-radius: 8px;
          border: 2px dashed #e0e0e0;
        }
        .no-messages-icon {
          font-size: 4em;
          margin-bottom: 20px;
        }
        @media (max-width: 768px) {
          body { padding: 10px; }
          .container { padding: 15px; }
          h1 { font-size: 1.5em; }
          .stats { flex-direction: column; gap: 15px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📱 SMS Simulator - ALI</h1>
        <div class="header-info">
          Real-time SMS testing dashboard • Port ${PORT}
        </div>
        <div class="stats">
          <div class="stat-item">
            <div class="stat-value" id="count">0</div>
            <div class="stat-label">Total Messages</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">✅</div>
            <div class="stat-label">Status: Running</div>
          </div>
          <div class="stat-item">
            <div class="stat-value" id="uptime">0s</div>
            <div class="stat-label">Uptime</div>
          </div>
        </div>
        <div class="controls">
          <button onclick="loadMessages()">🔄 Refresh</button>
          <button class="clear-btn" onclick="clearMessages()">🗑️ Clear All</button>
        </div>
        <div id="messages"></div>
      </div>

      <script>
        let startTime = Date.now();

        function formatUptime(seconds) {
          const hours = Math.floor(seconds / 3600);
          const minutes = Math.floor((seconds % 3600) / 60);
          const secs = Math.floor(seconds % 60);
          if (hours > 0) return \`\${hours}h \${minutes}m\`;
          if (minutes > 0) return \`\${minutes}m \${secs}s\`;
          return \`\${secs}s\`;
        }

        function updateUptime() {
          const uptime = (Date.now() - startTime) / 1000;
          document.getElementById('uptime').textContent = formatUptime(uptime);
        }

        function loadMessages() {
          fetch('/api/messages')
            .then(res => res.json())
            .then(messages => {
              const container = document.getElementById('messages');
              document.getElementById('count').textContent = messages.length;

              if (messages.length === 0) {
                container.innerHTML = \`
                  <div class="no-messages">
                    <div class="no-messages-icon">📭</div>
                    <h3>No messages yet</h3>
                    <p>Waiting for SMS messages...</p>
                  </div>
                \`;
                return;
              }

              container.innerHTML = messages.map(msg => {
                const to = Array.isArray(msg.to) ? msg.to.join(', ') : msg.to;
                const body = msg.body || msg.message || 'No content';
                return \`
                  <div class="message">
                    <div class="header">
                      <div>
                        <span class="to">\${to}</span>
                        <span class="badge">✓ Delivered</span>
                      </div>
                      <span class="timestamp">\${new Date(msg.timestamp).toLocaleString()}</span>
                    </div>
                    <div class="from">From: \${msg.from || 'Unknown'}</div>
                    <div class="body">\${body}</div>
                  </div>
                \`;
              }).join('');
            })
            .catch(err => console.error('Error loading messages:', err));
        }

        function clearMessages() {
          if (confirm('Clear all messages?')) {
            fetch('/api/messages', { method: 'DELETE' })
              .then(res => res.json())
              .then(data => {
                console.log(data.message);
                loadMessages();
              })
              .catch(err => console.error('Error clearing messages:', err));
          }
        }

        // Initial load
        loadMessages();
        updateUptime();

        // Auto-refresh every 2 seconds
        setInterval(loadMessages, 2000);
        setInterval(updateUptime, 1000);
      </script>
    </body>
    </html>
  `);
});

// Start server
const server = app.listen(PORT, () => {
  console.log(\`
╔════════════════════════════════════════════════════════════════╗
║              📱 SMS SIMULATOR - ALI STARTED                     ║
╠════════════════════════════════════════════════════════════════╣
║ Web Dashboard:  http://localhost:\${PORT}                            ║
║ API Endpoint:   POST http://localhost:\${PORT}/api/sms              ║
║ Health Check:   GET http://localhost:\${PORT}/health                ║
║ Status:         Ready to receive SMS messages                  ║
╚════════════════════════════════════════════════════════════════╝

📖 Documentation: See README.md for usage instructions
🔗 API Reference: http://localhost:\${PORT}/api/messages
  \`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\\n🛑 SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\\n🛑 SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
