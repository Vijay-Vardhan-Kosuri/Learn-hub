import fs from 'fs';
import net from 'net';
import path from 'path';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');
const isProdMode = process.argv.includes('--prod');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function ensureEnvFiles() {
  const examplePath = path.join(rootDir, '.env.example');
  if (!fs.existsSync(examplePath)) return;

  for (const targetDir of [backendDir, frontendDir]) {
    const targetEnv = path.join(targetDir, '.env');
    if (!fs.existsSync(targetEnv)) {
      fs.copyFileSync(examplePath, targetEnv);
      console.log(`[LearnHub] Created ${path.relative(rootDir, targetEnv)} from .env.example`);
    }
  }
}

function checkPort(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1500);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function ensurePostgresRunning() {
  let pgReady = await checkPort(5432);
  if (pgReady) {
    console.log('[LearnHub] PostgreSQL is already accepting connections on localhost:5432.');
    return;
  }

  console.log('[LearnHub] Starting PostgreSQL via Docker Compose...');
  const dockerRes = spawnSync('docker', ['compose', 'up', '-d'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (dockerRes.status !== 0) {
    console.error(
      '\n[LearnHub] Could not start PostgreSQL automatically. Make sure Docker Desktop or a local PostgreSQL server is running on port 5432.',
    );
    process.exit(1);
  }

  for (let i = 0; i < 20; i++) {
    pgReady = await checkPort(5432);
    if (pgReady) {
      console.log('[LearnHub] PostgreSQL is ready on localhost:5432.');
      return;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }

  console.error('[LearnHub] Timed out waiting for PostgreSQL on localhost:5432.');
  process.exit(1);
}

function runStep(cmd, args, cwd, label) {
  console.log(`[LearnHub] ${label}...`);
  const res = spawnSync(cmd, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    console.error(`[LearnHub] Failed during: ${label}`);
    process.exit(res.status || 1);
  }
}

function spawnService(label, cmd, args, cwd, extraEnv = {}) {
  const child = spawn(cmd, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, ...extraEnv },
  });
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });
  return child;
}

async function main() {
  ensureEnvFiles();
  await ensurePostgresRunning();

  runStep(npxCmd, ['prisma', 'generate'], backendDir, 'Generating Prisma Client');
  runStep(npxCmd, ['prisma', 'migrate', 'deploy'], backendDir, 'Applying PostgreSQL migrations');
  runStep(npxCmd, ['prisma', 'db', 'seed'], backendDir, 'Seeding database');

  const children = [];

  if (isProdMode) {
    runStep(npmCmd, ['run', 'build'], backendDir, 'Building backend');
    runStep(npmCmd, ['run', 'build'], frontendDir, 'Building frontend');
    console.log('\n[LearnHub] Integrated application running at http://localhost:5000\n');
    children.push(spawnService('learnhub', npmCmd, ['start'], backendDir));
  } else {
    console.log('\n[LearnHub] Starting integrated Frontend + Backend...');
    console.log('[LearnHub] App URL: http://localhost:5173');
    console.log('[LearnHub] API URL: http://localhost:5000/api\n');
    children.push(spawnService('backend', npmCmd, ['run', 'dev'], backendDir));
    children.push(spawnService('frontend', npmCmd, ['run', 'dev'], frontendDir));
  }

  const shutdown = () => {
    for (const child of children) {
      if (!child.killed) child.kill('SIGINT');
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[LearnHub] Startup failed:', err);
  process.exit(1);
});
