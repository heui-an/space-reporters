import { WebSocket } from 'ws';

const CHANNEL = 'mb7vmzae';
const ws = new WebSocket('ws://localhost:3055');

ws.on('open', () => {
  ws.send(JSON.stringify({ type: 'join', channel: CHANNEL }));
});

ws.on('message', (raw) => {
  const str = raw.toString();
  const msg = JSON.parse(str);

  if (msg.type === 'system' && str.includes('Joined')) {
    console.log('Joined! Sending export...');
    ws.send(JSON.stringify({
      id: 'debug-1',
      type: 'export_node_as_image',
      nodeId: '22:539',
      format: 'PNG',
      scale: 1,
    }));
  }

  // Log ALL messages
  const preview = str.length > 300 ? str.slice(0, 300) + '...' : str;
  console.log(`[${new Date().toISOString()}] RECV (${str.length} bytes):`, preview);
});

ws.on('error', e => console.error('Error:', e.message));

setTimeout(() => {
  console.log('Done waiting');
  ws.close();
  process.exit(0);
}, 20000);
