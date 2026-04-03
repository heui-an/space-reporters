import { WebSocket } from 'ws';

const CHANNEL = 'mb7vmzae';
const ws = new WebSocket('ws://localhost:3055');

ws.on('open', () => {
  console.log('Connected');
  // Try join_channel
  ws.send(JSON.stringify({ type: 'join_channel', channel: CHANNEL }));
});

ws.on('message', (raw) => {
  const str = raw.toString();
  console.log('RECV:', str.slice(0, 300));
});

ws.on('error', (e) => console.error('Error:', e.message));

setTimeout(() => {
  console.log('Timeout, trying export directly...');
  ws.send(JSON.stringify({ id: '1', type: 'export_node_as_image', nodeId: '22:539', format: 'PNG', scale: 1 }));
}, 3000);

setTimeout(() => { ws.close(); process.exit(0); }, 8000);
