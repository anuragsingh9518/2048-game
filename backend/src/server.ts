
import express, { type Request, type Response } from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';



const app = express();
const server = http.createServer(app);

const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 8080;


app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to the Multiplayer 2048 Server! HTTP is working.');
});

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});


wss.on('connection', (ws: WebSocket) => {
  console.log('🔌 New client connected!');

  ws.send(JSON.stringify({ type: 'info', message: 'Welcome! Searching for a match...' }));

  ws.on('message', (message: string) => {
    try {
      const data = JSON.parse(message);
      console.log('Received message from client:', data);
 
      ws.send(JSON.stringify({
        type: 'echo',
        originalMessage: data
      }));

    } catch (error) {
      console.error('Failed to parse message or handle client data:', error);
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format.' }));
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected.');
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server is live and listening on http://localhost:${PORT}`);
});