import { WebSocket } from 'ws';

const CHANNEL = 'mb7vmzae';
const ws = new WebSocket('ws://localhost:3055');
let joined = false;

ws.on('open', () => {
  ws.send(JSON.stringify({ type: 'join', channel: CHANNEL }));
});

ws.on('message', (raw) => {
  const str = raw.toString();
  const ts = new Date().toISOString().slice(11,23);

  if (str.includes('Joined channel') && !joined) {
    joined = true;
    console.log(`[${ts}] Joined! Sending export (waiting 60s for response)...`);
    ws.send(JSON.stringify({
      id: 'img-1',
      type: 'export_node_as_image',
      nodeId: '22:539',
      format: 'PNG',
      scale: 1,
    }));
  }

  const preview = str.length > 400 ? str.slice(0, 400) + `... (total ${str.length} bytes)` : str;
  console.log(`[${ts}] RECV:`, preview);
});

ws.on('error', e => console.error('Error:', e.message));

setTimeout(() => {
  console.log('60s timeout reached, closing');
  ws.close();
  process.exit(0);
}, 60000);
