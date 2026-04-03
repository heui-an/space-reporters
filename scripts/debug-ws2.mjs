import { WebSocket } from 'ws';

const CHANNEL = 'mb7vmzae';
const ws = new WebSocket('ws://localhost:3055');

ws.on('open', () => {
  console.log('Connected');
  ws.send(JSON.stringify({ type: 'join_channel', channel: CHANNEL }));
  setTimeout(() => {
    console.log('Sending export request...');
    ws.send(JSON.stringify({ id: 'test-1', type: 'export_node_as_image', nodeId: '22:539', format: 'PNG', scale: 1 }));
  }, 1500);
});

ws.on('message', (raw) => {
  const str = raw.toString();
  if (str.length > 500) {
    console.log('RECV (long):', str.slice(0, 200), '...', str.slice(-50));
    console.log('  Length:', str.length);
    // Try to parse and show keys
    try {
      const obj = JSON.parse(str);
      console.log('  Keys:', Object.keys(obj));
      if (obj.result) console.log('  result type:', typeof obj.result, obj.result.slice(0, 60));
    } catch(e) {}
  } else {
    console.log('RECV:', str);
  }
});

ws.on('error', (e) => console.error('Error:', e.message));

setTimeout(() => { ws.close(); process.exit(0); }, 15000);
