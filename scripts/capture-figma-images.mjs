/**
 * Passive listener: joins the channel and saves every imageData broadcast it sees.
 * Trigger exports via the MCP tool, and this script auto-saves each result.
 */
import { WebSocket } from 'ws';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '../src/assets/images');
mkdirSync(OUT_DIR, { recursive: true });

const CHANNEL = 'fgigwlq7';

// Map nodeId → filename
const NODE_MAP = {
  '22:539':              'spaceship.png',
  '22:540':              'star-small.png',
  '22:541':              'star-large.png',
  '22:542':              'planet.png',
  'I22:566;493:45999':   'benefit-1.png',
  'I22:567;493:45999':   'benefit-2.png',
  'I22:568;493:45999':   'benefit-3.png',
  'I22:569;493:45999':   'benefit-4.png',
  'I22:575;493:46134':   'video-tutorial.png',
  'I22:579;493:45999':   'news-1.png',
  'I22:580;493:45999':   'news-2.png',
  'I22:581;493:45999':   'news-3.png',
  'I22:588;493:46134':   'video-cta.png',
  'I22:593;493:46203':   'logo-dongascience.png',
  'I22:594;493:46203':   'logo-dongascience-2.png',
  'I22:595;493:46203':   'logo-dongascience-3.png',
  'I22:599;493:46203':   'logo-kolon.png',
  'I22:600;493:46203':   'logo-kari.png',
  'I22:601;493:46203':   'logo-kai.png',
  'I22:602;493:46203':   'logo-telepix.png',
  'I22:603;493:46203':   'logo-scientry.png',
  'I22:604;493:46203':   'logo-gist.png',
  'I22:605;493:46203':   'logo-kaist.png',
  'I22:606;493:46203':   'logo-spacemap.png',
};

const saved = new Set();
const ws = new WebSocket('ws://localhost:3055');

ws.on('open', () => {
  ws.send(JSON.stringify({ type: 'join', channel: CHANNEL }));
});

ws.on('message', (raw) => {
  let msg;
  try { msg = JSON.parse(raw.toString()); } catch { return; }

  if (msg.type === 'system' && typeof msg.message === 'string' && msg.message.includes('Joined')) {
    console.log('✅ Listening on channel:', CHANNEL);
    console.log('Waiting for MCP exports... (will save each image as it arrives)');
    console.log('Remaining:', Object.keys(NODE_MAP).length, 'images\n');
    return;
  }

  if (msg.type === 'broadcast' && msg.message?.result?.imageData) {
    const { nodeId, imageData } = msg.message.result;
    const filename = NODE_MAP[nodeId];
    if (!filename) {
      console.log(`  ℹ unknown node ${nodeId}, skipping`);
      return;
    }
    if (saved.has(filename)) {
      console.log(`  ↩ ${filename} already saved`);
      return;
    }
    const buf = Buffer.from(imageData, 'base64');
    writeFileSync(join(OUT_DIR, filename), buf);
    saved.add(filename);
    console.log(`  ✓ ${filename} (${Math.round(buf.length/1024)}KB)  [${saved.size}/${Object.keys(NODE_MAP).length}]`);

    if (saved.size === Object.keys(NODE_MAP).length) {
      console.log('\n🎉 All images saved!');
      ws.close();
      process.exit(0);
    }
  }
});

ws.on('error', e => { console.error('WS error:', e.message); process.exit(1); });

// Safety timeout 10 min
setTimeout(() => {
  console.log(`\nTimeout. Saved ${saved.size}/${Object.keys(NODE_MAP).length} images.`);
  ws.close();
  process.exit(0);
}, 600_000);
