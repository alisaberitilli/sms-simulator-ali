# SMS Simulator - ALI
# Docker image for containerized deployment

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application files
COPY server.js ./
COPY server-cluster.js ./

# Create non-root user
RUN addgroup -g 1001 smsuser && \
    adduser -D -u 1001 -G smsuser smsuser && \
    chown -R smsuser:smsuser /app

# Switch to non-root user
USER smsuser

# Expose port
EXPOSE 3030

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3030/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1); }).on('error', () => process.exit(1));"

# Start application
CMD ["node", "server.js"]
