# Installation Guide - SMS Simulator ALI

Complete installation instructions for development teams.

---

## 📋 Requirements

### Minimum Requirements
- **Node.js:** v14.0.0 or higher
- **npm:** v6.0.0 or higher
- **RAM:** 512MB minimum, 2GB recommended for high-load testing
- **CPU:** 1 core minimum, 4+ cores recommended for cluster mode
- **Disk:** 50MB for application + dependencies

### Recommended for Production
- **Node.js:** v18.x LTS or higher
- **RAM:** 4GB+ for sustained high-load scenarios
- **CPU:** 4+ cores for optimal performance
- **OS:** Linux (Ubuntu 20.04+, CentOS 8+) or macOS

---

## 🚀 Quick Install (5 Minutes)

### Step 1: Extract Package
```bash
# Extract the zip file
unzip sms-simulator-ali.zip
cd sms-simulator-ali
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start Server
```bash
npm start
```

### Step 4: Verify Installation
Open your browser to **http://localhost:3030**

You should see the SMS Simulator dashboard.

---

## 📦 Detailed Installation Options

### Option 1: Standard Installation

```bash
# 1. Navigate to directory
cd sms-simulator-ali

# 2. Install production dependencies only
npm install --production

# 3. Start the server
npm start
```

**Access:** http://localhost:3030

### Option 2: Development Installation

```bash
# 1. Navigate to directory
cd sms-simulator-ali

# 2. Install all dependencies (including dev tools)
npm install

# 3. Start with auto-reload
npm run dev
```

**Includes:** Auto-reload with nodemon for development

### Option 3: High-Performance Installation (Cluster Mode)

```bash
# 1. Standard installation
npm install --production

# 2. Start in cluster mode (one process per CPU core)
npm run cluster
```

**Best for:** Production environments, load testing scenarios

### Option 4: Docker Installation

```bash
# 1. Build Docker image
docker build -t sms-simulator-ali .

# 2. Run container
docker run -d -p 3030:3030 --name sms-simulator sms-simulator-ali

# 3. View logs
docker logs -f sms-simulator
```

**Best for:** Containerized deployments, microservices

### Option 5: PM2 Production Installation

```bash
# 1. Install dependencies
npm install --production

# 2. Install PM2 globally
npm install -g pm2

# 3. Start with PM2
pm2 start server.js --name sms-simulator

# 4. Save PM2 process list
pm2 save

# 5. Setup PM2 to start on boot
pm2 startup
```

**Best for:** Production servers, persistent operation

---

## 🔧 Configuration

### Change Default Port

**Method 1: Environment Variable**
```bash
PORT=3031 npm start
```

**Method 2: Modify server.js**
```javascript
// Line 6 in server.js
const PORT = process.env.PORT || 3031; // Change 3030 to your port
```

### Adjust Message Retention

Messages are automatically limited to last 100. To change:

```javascript
// In server.js, modify the message storage logic
if (messages.length > 200) { // Change 100 to 200
  messages.pop();
}
```

### Enable Debug Logging

```bash
DEBUG=* npm start
```

### Increase Memory Limit

For high-volume testing:

```bash
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

---

## 🔍 Verification Steps

### 1. Check Server is Running

```bash
curl http://localhost:3030/health
```

**Expected response:**
```json
{
  "status": "healthy",
  "uptime": 10.5,
  "messageCount": 0,
  "timestamp": "2025-11-24T14:30:00.000Z"
}
```

### 2. Test Sending SMS

```bash
curl -X POST http://localhost:3030/api/sms \
  -H "Content-Type: application/json" \
  -d '{"to":"+1234567890","from":"Test","body":"Installation verified!"}'
```

**Expected response:**
```json
{
  "success": true,
  "messageId": "sms-1700000000000",
  "message": "SMS queued for delivery"
}
```

### 3. View Dashboard

Open browser to **http://localhost:3030**

You should see:
- ✅ Real-time dashboard
- ✅ Message you just sent
- ✅ Auto-refresh working

---

## 🐳 Docker Installation (Detailed)

### Build Image

```bash
# Standard build
docker build -t sms-simulator-ali .

# Build with specific Node version
docker build --build-arg NODE_VERSION=18 -t sms-simulator-ali .
```

### Run Container

**Basic:**
```bash
docker run -d \
  -p 3030:3030 \
  --name sms-simulator \
  sms-simulator-ali
```

**With custom port:**
```bash
docker run -d \
  -p 3031:3030 \
  -e PORT=3030 \
  --name sms-simulator \
  sms-simulator-ali
```

**With resource limits:**
```bash
docker run -d \
  -p 3030:3030 \
  --name sms-simulator \
  --cpus="2" \
  --memory="2g" \
  sms-simulator-ali
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  sms-simulator:
    build: .
    ports:
      - "3030:3030"
    environment:
      - NODE_ENV=production
      - PORT=3030
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:3030/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1); })"]
      interval: 30s
      timeout: 3s
      retries: 3
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 512M
```

Start with Docker Compose:

```bash
docker-compose up -d
```

---

## 🖥️ System Setup (Linux Production)

### Ubuntu/Debian

```bash
# 1. Update system
sudo apt update && sudo apt upgrade -y

# 2. Install Node.js (via NodeSource)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. Verify installation
node --version
npm --version

# 4. Install application
cd /opt
sudo mkdir sms-simulator-ali
sudo chown $USER:$USER sms-simulator-ali
cd sms-simulator-ali
# Extract and install as shown above

# 5. Setup as system service (optional)
sudo cp sms-simulator.service /etc/systemd/system/
sudo systemctl enable sms-simulator
sudo systemctl start sms-simulator
```

### CentOS/RHEL

```bash
# 1. Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 2. Follow Ubuntu steps above for application installation
```

### macOS

```bash
# 1. Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. Install Node.js
brew install node

# 3. Install application (follow standard installation above)
```

---

## ⚙️ System Optimization

### Increase File Descriptor Limits (Linux)

```bash
# Temporary (current session)
ulimit -n 65536

# Permanent - add to /etc/security/limits.conf
echo "* soft nofile 65536" | sudo tee -a /etc/security/limits.conf
echo "* hard nofile 65536" | sudo tee -a /etc/security/limits.conf
```

### Optimize TCP Settings (Linux)

Add to `/etc/sysctl.conf`:

```bash
net.core.somaxconn = 1024
net.ipv4.tcp_max_syn_backlog = 2048
net.ipv4.ip_local_port_range = 10000 65000
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_fin_timeout = 15
```

Apply changes:

```bash
sudo sysctl -p
```

---

## 🔥 Firewall Configuration

### UFW (Ubuntu)

```bash
sudo ufw allow 3030/tcp
sudo ufw reload
```

### firewalld (CentOS)

```bash
sudo firewall-cmd --permanent --add-port=3030/tcp
sudo firewall-cmd --reload
```

### iptables

```bash
sudo iptables -A INPUT -p tcp --dport 3030 -j ACCEPT
sudo iptables-save | sudo tee /etc/iptables/rules.v4
```

---

## 📝 Post-Installation Checklist

- [ ] Server starts without errors
- [ ] Dashboard accessible at http://localhost:3030
- [ ] Health check endpoint returns healthy status
- [ ] Can send test SMS via API
- [ ] Test SMS appears in dashboard
- [ ] Auto-refresh is working
- [ ] Load test script runs successfully
- [ ] (Production) PM2 or systemd service configured
- [ ] (Production) Firewall rules configured
- [ ] (Production) Monitoring/alerting setup

---

## 🆘 Troubleshooting Installation

### Issue: "npm install" fails

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and retry
rm -rf node_modules
npm install
```

### Issue: Port 3030 already in use

**Solution:**
```bash
# Find process using port
lsof -i :3030

# Kill the process or use different port
PORT=3031 npm start
```

### Issue: Permission denied on Linux

**Solution:**
```bash
# Don't use sudo with npm install
# Instead, fix npm permissions
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.profile
source ~/.profile
```

### Issue: Module not found

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## 📞 Support

If you encounter issues during installation:

1. Check the README.md for additional information
2. Review the PERFORMANCE_TESTING.md for optimization tips
3. Contact: ali@utilli.com

---

## ✅ Next Steps After Installation

1. **Read the README.md** - Complete usage documentation
2. **Try the built-in load test** - `npm test`
3. **Review PERFORMANCE_TESTING.md** - Learn about performance capabilities
4. **Integrate with your application** - See API examples in README
5. **Set up monitoring** - Configure PM2 or Docker health checks

---

**Installation complete! You're ready to start testing SMS functionality.**
