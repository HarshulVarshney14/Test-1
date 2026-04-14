// socketSingleton.ts
import { io, Socket } from 'socket.io-client';
let aiSocket: Socket | null = null;

export function getAISocket() {
    if (!aiSocket) {
      aiSocket = io(process.env.REACT_APP_SERVER as string, {
        path: '/socket.io/AIServer',
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });
      aiSocket.on('connect', () => console.log('[socket][connect] AI', aiSocket?.id, new Date().toISOString()));
    }
    return aiSocket;
  }

  export function closeAISocket() {
    if (aiSocket) {
      aiSocket.close();
      aiSocket = null;
    }
  }