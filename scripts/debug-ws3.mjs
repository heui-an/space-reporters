import { WebSocket } from 'ws';

const CHANNEL = 'mb7vmzae';
const ws = new WebSocket('ws://localhost:3055');

const formats = [
  { type: 'join_channel', channel: CHANNEL },
  { type: 'join', channel: CHANNEL },
  { type: 'joinChannel', channel: CHANNEL },
  { channel: CHANNEL },
];
let idx = 0;

ws.on('open', () => {
  console.log('Connected - trying format', idx);
  ws.send(JSON.stringify(formats[idx]));
});

ws.on('message', (raw) => {
  const str = raw.toString();
  console.log('RECV:', str.slice(0, 300));

  // If still getting "please join", try next format
  if (str.includes('Please join') && idx < formats.length - 1) {
    idx++;
    console.log('Trying format', idx, JSON.stringify(formats[idx]));
    setTimeout(() => ws.send(JSON.stringify(formats[idx])), 500);
  } else if (!str.includes('Please join')) {
    // Joined! Try export
    console.log('Joined! Sending export...');
    setTimeout(() => {
      ws.send(JSON.stringify({ id: 'test-1', type: 'export_node_as_image', nodeId: '22:539', format: 'PNG', scale: 1 }));
    }, 500);
  }
});

ws.on('error', (e) => console.error('Error:', e.message));
setTimeout(() => { ws.close(); process.exit(0); }, 20000);
