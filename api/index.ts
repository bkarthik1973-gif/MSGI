import { createApiApp } from '../src/server/chatApp.ts';

const { app } = createApiApp({
  websocketSupported: false,
});

export default app;
