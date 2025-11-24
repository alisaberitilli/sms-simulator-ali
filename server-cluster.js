/**
 * SMS Simulator - ALI (Cluster Mode)
 *
 * Runs multiple worker processes for high-performance scenarios
 * One worker per CPU core for maximum throughput
 *
 * Usage: node server-cluster.js
 */

const cluster = require('cluster');
const os = require('os');

const numCPUs = os.cpus().length;

if (cluster.isMaster) {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║          SMS SIMULATOR - ALI (CLUSTER MODE)                     ║
╠════════════════════════════════════════════════════════════════╣
║ Master Process: ${process.pid.toString().padEnd(48)}║
║ CPU Cores:      ${numCPUs.toString().padEnd(48)}║
║ Workers:        ${numCPUs.toString().padEnd(48)}║
╚════════════════════════════════════════════════════════════════╝
  `);

  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    const worker = cluster.fork();
    console.log(`✅ Worker ${i + 1}/${numCPUs} started (PID: ${worker.process.pid})`);
  }

  // Handle worker exit
  cluster.on('exit', (worker, code, signal) => {
    console.log(`⚠️  Worker ${worker.process.pid} died (${signal || code})`);
    console.log('🔄 Starting a new worker...');
    const newWorker = cluster.fork();
    console.log(`✅ New worker started (PID: ${newWorker.process.pid})`);
  });

  // Handle master shutdown
  process.on('SIGTERM', () => {
    console.log('\n🛑 SIGTERM received, shutting down cluster...');
    for (const id in cluster.workers) {
      cluster.workers[id].kill();
    }
  });

  process.on('SIGINT', () => {
    console.log('\n🛑 SIGINT received, shutting down cluster...');
    for (const id in cluster.workers) {
      cluster.workers[id].kill();
    }
    process.exit(0);
  });

} else {
  // Worker processes run the server
  require('./server.js');
}
