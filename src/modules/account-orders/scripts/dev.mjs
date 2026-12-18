import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const moduleDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(moduleDir, '..', '..');
const envPath = path.join(moduleDir, '.env');

function readGoogleClientId(filePath) {
  if (!fs.existsSync(filePath)) return '';
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    if (key === 'VITE_GOOGLE_CLIENT_ID') {
      return line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    }
  }
  return '';
}

const clientId = readGoogleClientId(envPath);
const env = { ...process.env };
if (clientId) {
  env.VITE_GOOGLE_CLIENT_ID = clientId;
}

const viteBin = path.join(
  repoRoot,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'vite.cmd' : 'vite'
);

const child = spawn(viteBin, [], {
  cwd: repoRoot,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
