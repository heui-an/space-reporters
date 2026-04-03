import { WebSocket } from 'ws';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '../src/assets/images');
mkdirSync(OUT_DIR, { recursive: true });

const CHANNEL = 'fgigwlq7';
const WS_URL = 'ws://localhost:3055';

const EXPORTS = [
  { nodeId: '22:539',              filename: 'spaceship.png' },
  { nodeId: '22:540',              filename: 'star-small.png' },
  { nodeId: '22:541',              filename: 'star-large.png' },
  { nodeId: '22:542',              filename: 'planet.png' },
  { nodeId: 'I22:566;493:45999',   filename: 'benefit-1.png' },
  { nodeId: 'I22:567;493:45999',   filename: 'benefit-2.png' },
  { nodeId: 'I22:568;493:45999',   filename: 'benefit-3.png' },
  { nodeId: 'I22:569;493:45999',   filename: 'benefit-4.png' },
  { nodeId: 'I22:575;493:46134',   filename: 'video-tutorial.png' },
  { nodeId: 'I22:579;493:45999',   filename: 'news-1.png' },
  { nodeId: 'I22:580;493:45999',   filename: 'news-2.png' },
  { nodeId: 'I22:581;493:45999',   filename: 'news-3.png' },
  { nodeId: 'I22:588;493:46134',   filename: 'video-cta.png' },
  { nodeId: 'I22:593;493:46203',   filename: 'logo-dongascience.png' },
  { nodeId: 'I22:594;493:46203',   filename: 'logo-dongascience-2.png' },
  { nodeId: 'I22:595;493:46203',   filename: 'logo-dongascience-3.png' },
  { nodeId: 'I22:599;493:46203',   filename: 'logo-kolon.png' },
  { nodeId: 'I22:600;493:46203',   filename: 'logo-kari.png' },
  { nodeId: 'I22:601;493:46203',   filename: 'logo-kai.png' },
  { nodeId: 'I22:602;493:46203',   filename: 'logo-telepix.png' },
  { nodeId: 'I22:603;493:46203',   filename: 'logo-scientry.png' },
  { nodeId: 'I22:604;493:46203',   filename: 'logo-gist.png' },
  { nodeId: 'I22:605;493:46203',   filename: 'logo-kaist.png' },
  { nodeId: 'I22:606;493:46203',   filename: 'logo-spacemap.png' },
];

const pending = new Map(); // id → { filename, resolve }
const ws = new WebSocket(WS_URL);

ws.on('open', () => {
  console.log('Connected. Joining channel:', CHANNEL);
  ws.send(JSON.stringify({ type: 'join', channel: CHANNEL }));
});

ws.on('message', (raw) => {
  const str = raw.toString();
  let msg;
  try { msg = JSON.parse(str); } catch { return; }

  // Joined
  if (msg.type === 'system' && typeof msg.message === 'string' && msg.message.includes('Joined channel')) {
    console.log('Joined! Starting exports...');
    setTimeout(runExports, 300);
    return;
  }

  // Broadcast from Figma plugin
  if (msg.type === 'broadcast' && msg.message) {
    const inner = msg.message;
    const id = inner.id || inner.commandId;

    if (id && pending.has(id) && inner.result) {
      const { filename, resolve } = pending.get(id);
      pending.delete(id);

      const imageData = inner.result.imageData;
      if (imageData) {
        const buf = Buffer.from(imageData, 'base64');
        const outPath = join(OUT_DIR, filename);
        writeFileSync(outPath, buf);
        console.log(`  ✓ ${filename} (${Math.round(buf.length / 1024)}KB)`);
      } else {
        console.warn(`  ✗ ${filename}: no imageData`, JSON.stringify(inner.result).slice(0, 100));
      }
      resolve();
    }
  }
});

ws.on('error', (e) => console.error('WS error:', e.message));

function exportNode({ nodeId, filename }) {
  return new Promise((resolve) => {
    const id = randomUUID();
    pending.set(id, { filename, resolve });
    ws.send(JSON.stringify({
      id,
      command: 'export_node_as_image',
      params: { nodeId, format: 'PNG', scale: 2, commandId: id },
    }));
  });
}

async function runExports() {
  console.log(`Exporting ${EXPORTS.length} assets...`);
  for (const item of EXPORTS) {
    process.stdout.write(`  → ${item.filename} ... `);
    await Promise.race([
      exportNode(item),
      new Promise(r => setTimeout(() => { process.stdout.write('TIMEOUT\n'); r(); }, 30000)),
    ]);
  }
  console.log('\nAll done! Images saved to:', OUT_DIR);
  ws.close();
  process.exit(0);
}
