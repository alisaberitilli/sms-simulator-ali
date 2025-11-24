/**
 * Load Testing Script for SMS Simulator
 *
 * Usage: node tests/test-load.js [messages] [batch_size]
 * Example: node tests/test-load.js 10000 100
 */

const http = require('http');

const SMS_HOST = process.env.SMS_HOST || 'localhost';
const SMS_PORT = process.env.SMS_PORT || 3030;
const TOTAL_MESSAGES = parseInt(process.argv[2]) || 1000;
const CONCURRENT_BATCH = parseInt(process.argv[3]) || 50;

function sendSMS(index) {
  return new Promise((resolve, reject) => {
    const start = Date.now();

    const payload = JSON.stringify({
      to: `+123456${index.toString().padStart(4, '0')}`,
      from: 'LoadTest',
      body: `Performance test message #${index}`,
    });

    const options = {
      hostname: SMS_HOST,
      port: SMS_PORT,
      path: '/api/sms',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        const duration = Date.now() - start;
        if (res.statusCode === 200) {
          resolve({ success: true, duration, index });
        } else {
          resolve({ success: false, duration, index, statusCode: res.statusCode });
        }
      });
    });

    req.on('error', (error) => {
      reject({ success: false, duration: Date.now() - start, index, error: error.message });
    });

    req.write(payload);
    req.end();
  });
}

async function runLoadTest() {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║           SMS SIMULATOR - LOAD TEST STARTING                ║
╠════════════════════════════════════════════════════════════╣
║ Target:             http://${SMS_HOST}:${SMS_PORT}/api/sms${' '.repeat(Math.max(0, 15 - SMS_HOST.length - SMS_PORT.toString().length))}║
║ Total Messages:     ${TOTAL_MESSAGES.toString().padStart(10)}${' '.repeat(36)}║
║ Batch Size:         ${CONCURRENT_BATCH.toString().padStart(10)}${' '.repeat(36)}║
║ Batches:            ${Math.ceil(TOTAL_MESSAGES / CONCURRENT_BATCH).toString().padStart(10)}${' '.repeat(36)}║
╚════════════════════════════════════════════════════════════╝
  `);

  const startTime = Date.now();
  const results = [];
  let completed = 0;

  for (let i = 0; i < TOTAL_MESSAGES; i += CONCURRENT_BATCH) {
    const batch = [];
    const batchSize = Math.min(CONCURRENT_BATCH, TOTAL_MESSAGES - i);

    for (let j = 0; j < batchSize; j++) {
      batch.push(sendSMS(i + j).catch(err => err));
    }

    const batchResults = await Promise.all(batch);
    results.push(...batchResults);
    completed += batchSize;

    // Progress update every 10% or every 1000 messages
    if (completed % Math.max(Math.floor(TOTAL_MESSAGES / 10), 1000) === 0 || completed === TOTAL_MESSAGES) {
      const progress = ((completed / TOTAL_MESSAGES) * 100).toFixed(1);
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      const rate = (completed / (Date.now() - startTime) * 1000).toFixed(0);
      process.stdout.write(`\r⏳ Progress: ${progress}% (${completed}/${TOTAL_MESSAGES}) | ${rate} SMS/sec | ${elapsed}s elapsed`);
    }
  }

  console.log('\n'); // New line after progress

  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const successfulDurations = results.filter(r => r.success).map(r => r.duration);

  // Calculate statistics
  const avgLatency = successfulDurations.reduce((a, b) => a + b, 0) / successfulDurations.length || 0;
  const sortedDurations = successfulDurations.sort((a, b) => a - b);
  const p50 = sortedDurations[Math.floor(sortedDurations.length * 0.5)] || 0;
  const p95 = sortedDurations[Math.floor(sortedDurations.length * 0.95)] || 0;
  const p99 = sortedDurations[Math.floor(sortedDurations.length * 0.99)] || 0;
  const minLatency = Math.min(...successfulDurations) || 0;
  const maxLatency = Math.max(...successfulDurations) || 0;
  const throughput = TOTAL_MESSAGES / duration;
  const successRate = (successful / TOTAL_MESSAGES * 100).toFixed(2);

  console.log(`
╔════════════════════════════════════════════════════════════╗
║                   LOAD TEST RESULTS                         ║
╠════════════════════════════════════════════════════════════╣
║ ✅ Successful:       ${successful.toString().padStart(10)}${' '.repeat(36)}║
║ ❌ Failed:           ${failed.toString().padStart(10)}${' '.repeat(36)}║
║ 📊 Success Rate:     ${successRate.padStart(10)}%${' '.repeat(35)}║
║                                                             ║
║ ⏱️  Duration:         ${duration.toFixed(2).padStart(10)}s${' '.repeat(35)}║
║ 🚀 Throughput:       ${throughput.toFixed(2).padStart(10)} SMS/sec${' '.repeat(27)}║
║                                                             ║
║ 📈 Latency Stats:                                           ║
║    • Average:        ${avgLatency.toFixed(2).padStart(10)}ms${' '.repeat(34)}║
║    • Min:            ${minLatency.toString().padStart(10)}ms${' '.repeat(34)}║
║    • Max:            ${maxLatency.toString().padStart(10)}ms${' '.repeat(34)}║
║    • P50 (Median):   ${p50.toString().padStart(10)}ms${' '.repeat(34)}║
║    • P95:            ${p95.toString().padStart(10)}ms${' '.repeat(34)}║
║    • P99:            ${p99.toString().padStart(10)}ms${' '.repeat(34)}║
╚════════════════════════════════════════════════════════════╝
  `);

  if (failed > 0) {
    console.log('\n⚠️  Failed Requests:');
    results.filter(r => !r.success).slice(0, 10).forEach(r => {
      console.log(`   • Message #${r.index}: ${r.error || `HTTP ${r.statusCode}`}`);
    });
    if (failed > 10) {
      console.log(`   ... and ${failed - 10} more failures`);
    }
  }

  // Performance assessment
  console.log('\n📋 Performance Assessment:');
  if (throughput > 1000) {
    console.log('   ✅ Excellent: Throughput exceeds 1000 SMS/sec');
  } else if (throughput > 500) {
    console.log('   ✅ Good: Throughput between 500-1000 SMS/sec');
  } else if (throughput > 100) {
    console.log('   ⚠️  Moderate: Throughput between 100-500 SMS/sec');
  } else {
    console.log('   ❌ Poor: Throughput below 100 SMS/sec - investigate bottlenecks');
  }

  if (avgLatency < 50) {
    console.log('   ✅ Excellent: Average latency under 50ms');
  } else if (avgLatency < 200) {
    console.log('   ✅ Good: Average latency under 200ms');
  } else if (avgLatency < 500) {
    console.log('   ⚠️  Moderate: Average latency between 200-500ms');
  } else {
    console.log('   ❌ Poor: Average latency exceeds 500ms - investigate bottlenecks');
  }

  if (parseFloat(successRate) >= 99.9) {
    console.log('   ✅ Excellent: Success rate 99.9% or higher');
  } else if (parseFloat(successRate) >= 99) {
    console.log('   ✅ Good: Success rate 99% or higher');
  } else if (parseFloat(successRate) >= 95) {
    console.log('   ⚠️  Moderate: Success rate between 95-99%');
  } else {
    console.log('   ❌ Poor: Success rate below 95% - investigate failures');
  }

  console.log('\n');
  process.exit(failed > 0 ? 1 : 0);
}

// Handle interruption
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Test interrupted by user');
  process.exit(1);
});

// Run the test
runLoadTest().catch(error => {
  console.error('\n❌ Load test failed:', error);
  process.exit(1);
});
