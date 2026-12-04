import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import {
  createApiApp,
  getConversationId,
  signSessionToken,
  verifySessionToken,
} from './src/server/chatApp.ts';

export { getConversationId, signSessionToken, verifySessionToken };

export interface CreateChatServerOptions {
  storePath?: string | null;
}

export function createChatServer(options: CreateChatServerOptions = {}) {
  const wss = new WebSocketServer({ noServer: true });
  const activeSockets = new Map<string, Set<WebSocket>>();

  function getOnlineUserIds(): string[] {
    const online: string[] = [];
    for (const [uid, sockets] of activeSockets.entries()) {
      if (sockets.size > 0) online.push(uid);
    }
    return online;
  }

  function isUserOnline(userId: string): boolean {
    return (activeSockets.get(userId)?.size || 0) > 0;
  }

  function sendToUser(userId: string, payload: unknown): void {
    const sockets = activeSockets.get(userId);
    if (!sockets) return;
    const raw = JSON.stringify(payload);
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(raw);
      }
    }
  }

  function broadcastPresence(): void {
    const payload = JSON.stringify({
      type: 'chat:presence',
      onlineUserIds: getOnlineUserIds(),
    });
    for (const sockets of activeSockets.values()) {
      for (const ws of sockets) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(payload);
        }
      }
    }
  }

  const { app, participants } = createApiApp({
    storePath: options.storePath,
    websocketSupported: !Boolean(process.env.VERCEL),
    isUserOnline,
    getOnlineUserIds,
    sendToUser,
  });

  const httpServer = http.createServer(app);

  httpServer.on('upgrade', (request, socket, head) => {
    const reqUrl = new URL(request.url || '/', 'http://localhost');
    if (reqUrl.pathname !== '/ws/chat') {
      socket.destroy();
      return;
    }

    const token = reqUrl.searchParams.get('token') || '';
    const userId = verifySessionToken(token);
    if (!userId || !participants.has(userId)) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request, userId);
    });
  });

  wss.on('connection', (ws: WebSocket, _req: http.IncomingMessage, userId: string) => {
    let set = activeSockets.get(userId);
    if (!set) {
      set = new Set<WebSocket>();
      activeSockets.set(userId, set);
    }
    set.add(ws);

    ws.send(
      JSON.stringify({
        type: 'chat:presence',
        onlineUserIds: getOnlineUserIds(),
      })
    );
    broadcastPresence();

    ws.on('close', () => {
      const current = activeSockets.get(userId);
      if (current) {
        current.delete(ws);
        if (current.size === 0) {
          activeSockets.delete(userId);
        }
      }
      broadcastPresence();
    });
  });

  return { app, httpServer, wss };
}

async function startServer() {
  const { app, httpServer } = createChatServer();
  const isProd = process.env.NODE_ENV === 'production';
  const __dirname = path.dirname(fileURLToPath(import.meta.url));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/ws/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`MSGI One server listening on http://0.0.0.0:${port}`);
  });
}

const isEntryPoint =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  startServer().catch((err) => {
    console.error('Failed to start MSGI One server:', err);
    process.exit(1);
  });
}
