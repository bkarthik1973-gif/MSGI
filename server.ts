import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { SOP_ALUMNI_RAW, SOP_MENTORS_RAW, SOP_STAFF_RAW } from './src/data/sopDataset.ts';
import {
  evaluateMessageSafety,
  type MessageSafetyDecision,
} from './src/server/messageSafety.ts';

export type MessageReadStatus = 'sent' | 'delivered' | 'read';

export interface ServerConversation {
  id: string;
  participantIds: string[];
  createdAt: string;
  lastMessageAt: string;
}

export interface ServerMessage {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  sentAt: string;
  readStatus: MessageReadStatus;
}

interface ParticipantRecord {
  id: string;
  role: 'student' | 'alumni' | 'faculty' | 'admin';
  allowDirectMessages: boolean;
  profileVisibility: string;
}

interface PersistedChatStore {
  conversations: ServerConversation[];
  messages: ServerMessage[];
}

interface AuthedRequest extends Request {
  authUserId?: string;
}

const SESSION_SECRET = process.env.CHAT_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const MAX_MESSAGE_LENGTH = 2000;
const STORE_PATH = '/tmp/msgi-one-chat-store.json';

function buildParticipantRegistry(): Map<string, ParticipantRecord> {
  const map = new Map<string, ParticipantRecord>();

  map.set('student-demo', {
    id: 'student-demo',
    role: 'student',
    allowDirectMessages: true,
    profileVisibility: 'Visible to MSGI members',
  });

  map.set('admin-1', {
    id: 'admin-1',
    role: 'admin',
    allowDirectMessages: true,
    profileVisibility: 'Visible to MSGI members',
  });

  for (const row of SOP_ALUMNI_RAW) {
    map.set(row.alumniId, {
      id: row.alumniId,
      role: 'alumni',
      allowDirectMessages: row.dataSharingConsent === 'Yes',
      profileVisibility: row.profileVisibility,
    });
  }

  for (const row of SOP_STAFF_RAW) {
    map.set(row.staffId, {
      id: row.staffId,
      role: 'faculty',
      allowDirectMessages: true,
      profileVisibility: 'Visible to MSGI members',
    });
  }

  for (const row of SOP_MENTORS_RAW) {
    map.set(row.mentorId, {
      id: row.mentorId,
      role: row.mentorType === 'Faculty Mentor' ? 'faculty' : 'alumni',
      allowDirectMessages: true,
      profileVisibility: 'Visible to MSGI members',
    });
  }

  return map;
}

export function getConversationId(userA: string, userB: string): string {
  const [first, second] = [userA, userB].sort();
  return `conv__${first}__${second}`;
}

function getYesterdayIso(hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function createInitialStore(): PersistedChatStore {
  const t1 = getYesterdayIso(18, 15);
  const t2 = getYesterdayIso(18, 22);
  const convId = getConversationId('AL001', 'student-demo');
  return {
    conversations: [
      {
        id: convId,
        participantIds: ['AL001', 'student-demo'],
        createdAt: t1,
        lastMessageAt: t2,
      },
    ],
    messages: [
      {
        id: 'msg-1',
        conversationId: convId,
        senderId: 'AL001',
        receiverId: 'student-demo',
        content: 'Happy to review your Kubernetes and DevOps project repository.',
        sentAt: t1,
        readStatus: 'read',
      },
      {
        id: 'msg-2',
        conversationId: convId,
        senderId: 'student-demo',
        receiverId: 'AL001',
        content: 'Thank you! Sharing my architecture notes shortly.',
        sentAt: t2,
        readStatus: 'read',
      },
    ],
  };
}

function loadChatStore(storePath: string | null): PersistedChatStore {
  if (storePath) {
    try {
      if (fs.existsSync(storePath)) {
        const raw = fs.readFileSync(storePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedChatStore>;
        if (Array.isArray(parsed.conversations) && Array.isArray(parsed.messages)) {
          return {
            conversations: parsed.conversations,
            messages: parsed.messages,
          };
        }
      }
    } catch {
      // Fall back to fresh seed store if file is corrupted or inaccessible
    }
  }
  return createInitialStore();
}

function saveChatStore(storePath: string | null, store: PersistedChatStore): void {
  if (!storePath) return;
  try {
    fs.writeFileSync(storePath, JSON.stringify(store), 'utf8');
  } catch {
    // Non-fatal in read-only environments
  }
}

export function signSessionToken(userId: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifySessionToken(token: string): string | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.sub;
  } catch {
    return null;
  }
}

export interface CreateChatServerOptions {
  storePath?: string | null;
}

export function createChatServer(options: CreateChatServerOptions = {}) {
  const storePath = options.storePath === undefined ? STORE_PATH : options.storePath;
  const participants = buildParticipantRegistry();
  const store = loadChatStore(storePath);
  const safetyAuditLog: Array<{
    id: string;
    senderId: string;
    receiverId: string;
    decision: MessageSafetyDecision;
    category: string;
    aiEvaluated: boolean;
    evaluatedAt: string;
  }> = [];

  const app = express();
  app.use(express.json({ limit: '64kb' }));

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });
  const activeSockets = new Map<string, Set<WebSocket>>();

  function getOnlineUserIds(): string[] {
    const online: string[] = [];
    for (const [uid, sockets] of activeSockets.entries()) {
      if (sockets.size > 0) online.push(uid);
    }
    return online;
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

  const requireChatAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const userId = verifySessionToken(token);
    if (!userId || !participants.has(userId)) {
      res.status(401).json({ error: 'Authentication required for messaging.' });
      return;
    }
    req.authUserId = userId;
    next();
  };

  function validateDirectMessageAllowed(
    senderId: string,
    receiverId: string,
    allowExistingConversation: boolean
  ): string | null {
    if (!participants.has(senderId)) {
      return 'Sender account is not recognized.';
    }
    if (!participants.has(receiverId)) {
      return 'Recipient account does not exist in the MSGI directory.';
    }
    if (senderId === receiverId) {
      return 'Cannot start a direct conversation with yourself.';
    }
    const convId = getConversationId(senderId, receiverId);
    const hasExistingConversation = store.conversations.some((c) => c.id === convId);
    if (allowExistingConversation && hasExistingConversation) {
      return null;
    }
    const target = participants.get(receiverId)!;
    if (
      !target.allowDirectMessages ||
      target.profileVisibility === 'Limited' ||
      target.profileVisibility === 'Private'
    ) {
      return 'Direct messaging is restricted by this member’s privacy settings.';
    }
    return null;
  }

  // Sync the authenticated user's own allowDirectMessages privacy preference
  app.post('/api/chat/privacy', requireChatAuth, (req: AuthedRequest, res: Response) => {
    const authUserId = req.authUserId!;
    const allow = req.body?.allowDirectMessages;
    if (typeof allow !== 'boolean') {
      res.status(400).json({ error: 'allowDirectMessages boolean is required.' });
      return;
    }
    const record = participants.get(authUserId);
    if (record) {
      record.allowDirectMessages = allow;
    }
    res.json({ userId: authUserId, allowDirectMessages: allow });
  });

  // Issue a scoped in-memory session token for an authenticated MSGI account
  app.post('/api/chat/session', (req: Request, res: Response) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
    if (!userId || !participants.has(userId)) {
      res.status(400).json({ error: 'Valid MSGI participant userId is required.' });
      return;
    }
    const { token, expiresAt } = signSessionToken(userId);
    res.json({ token, userId, expiresAt });
  });

  // Fetch conversations visible ONLY to the authenticated participant
  app.get('/api/chat/conversations', requireChatAuth, (req: AuthedRequest, res: Response) => {
    const authUserId = req.authUserId!;
    const userConversations = store.conversations
      .filter((c) => c.participantIds.includes(authUserId))
      .sort((a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt));

    const convIds = new Set(userConversations.map((c) => c.id));
    const userMessages = store.messages
      .filter((m) => convIds.has(m.conversationId))
      .sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));

    res.json({
      conversations: userConversations,
      messages: userMessages,
      onlineUserIds: getOnlineUserIds(),
    });
  });

  // Create or fetch a 1-on-1 conversation with an eligible MSGI participant
  app.post('/api/chat/conversations', requireChatAuth, (req: AuthedRequest, res: Response) => {
    const authUserId = req.authUserId!;
    const participantId =
      typeof req.body?.participantId === 'string' ? req.body.participantId.trim() : '';

    const restriction = validateDirectMessageAllowed(authUserId, participantId, true);
    if (restriction) {
      res.status(403).json({ error: restriction });
      return;
    }

    const convId = getConversationId(authUserId, participantId);
    let conversation = store.conversations.find((c) => c.id === convId);
    if (!conversation) {
      const now = new Date().toISOString();
      conversation = {
        id: convId,
        participantIds: [authUserId, participantId].sort(),
        createdAt: now,
        lastMessageAt: now,
      };
      store.conversations.push(conversation);
      saveChatStore(storePath, store);
    }

    const convMessages = store.messages
      .filter((m) => m.conversationId === conversation.id)
      .sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));

    res.json({ conversation, messages: convMessages });
  });

  // Fetch messages for a specific conversation (participant-only isolation enforced)
  app.get(
    '/api/chat/conversations/:id/messages',
    requireChatAuth,
    (req: AuthedRequest, res: Response) => {
      const authUserId = req.authUserId!;
      const convId = req.params.id;
      const conversation = store.conversations.find((c) => c.id === convId);
      if (!conversation) {
        res.status(404).json({ error: 'Conversation not found.' });
        return;
      }
      if (!conversation.participantIds.includes(authUserId)) {
        res.status(403).json({ error: 'Access denied: not a participant in this conversation.' });
        return;
      }

      const messages = store.messages
        .filter((m) => m.conversationId === convId)
        .sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));

      res.json({ conversation, messages });
    }
  );

  // Mark unread incoming messages in a conversation as read
  app.post(
    '/api/chat/conversations/:id/read',
    requireChatAuth,
    (req: AuthedRequest, res: Response) => {
      const authUserId = req.authUserId!;
      const convId = req.params.id;
      const conversation = store.conversations.find((c) => c.id === convId);
      if (!conversation) {
        res.status(404).json({ error: 'Conversation not found.' });
        return;
      }
      if (!conversation.participantIds.includes(authUserId)) {
        res.status(403).json({ error: 'Access denied: not a participant in this conversation.' });
        return;
      }

      const updatedIds: string[] = [];
      for (const msg of store.messages) {
        if (
          msg.conversationId === convId &&
          msg.receiverId === authUserId &&
          msg.readStatus !== 'read'
        ) {
          msg.readStatus = 'read';
          updatedIds.push(msg.id);
        }
      }

      if (updatedIds.length > 0) {
        saveChatStore(storePath, store);
        for (const pid of conversation.participantIds) {
          sendToUser(pid, {
            type: 'chat:read',
            conversationId: convId,
            readerId: authUserId,
            messageIds: updatedIds,
          });
        }
      }

      res.json({ updatedIds });
    }
  );

  // Send a private direct message (validates sender == authenticated user, receiver, privacy, safety, and content)
  app.post('/api/chat/messages', requireChatAuth, async (req: AuthedRequest, res: Response) => {
    const authUserId = req.authUserId!;
    const bodySenderId = typeof req.body?.senderId === 'string' ? req.body.senderId.trim() : '';
    if (bodySenderId && bodySenderId !== authUserId) {
      res.status(403).json({ error: 'Sender mismatch: cannot send messages as another user.' });
      return;
    }

    const receiverId =
      typeof req.body?.receiverId === 'string' ? req.body.receiverId.trim() : '';
    const requestedConvId =
      typeof req.body?.conversationId === 'string' ? req.body.conversationId.trim() : '';
    const rawContent = typeof req.body?.content === 'string' ? req.body.content : '';
    const content = rawContent.trim();

    if (!content) {
      res.status(400).json({ error: 'Message content cannot be empty.' });
      return;
    }
    if (content.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({ error: `Message exceeds ${MAX_MESSAGE_LENGTH} character limit.` });
      return;
    }

    const restriction = validateDirectMessageAllowed(authUserId, receiverId, true);
    if (restriction) {
      res.status(403).json({ error: restriction });
      return;
    }

    const expectedConvId = getConversationId(authUserId, receiverId);
    if (requestedConvId && requestedConvId !== expectedConvId) {
      res.status(403).json({ error: 'Access denied: conversation participants do not match.' });
      return;
    }

    let safetyResult;
    try {
      safetyResult = await evaluateMessageSafety(content);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      if (/RESOURCE_EXHAUSTED|429/i.test(errMsg)) {
        res.status(429).json({
          error: 'Message safety verification is temporarily rate-limited. Please retry shortly.',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to complete AI message safety verification. Message was not sent.',
      });
      return;
    }

    // Keep safety audit metadata strictly separate from delivered chat messages (no keywords or body stored)
    safetyAuditLog.push({
      id: `safety-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      senderId: authUserId,
      receiverId,
      decision: safetyResult.decision,
      category: safetyResult.category,
      aiEvaluated: safetyResult.aiEvaluated,
      evaluatedAt: new Date().toISOString(),
    });
    if (safetyAuditLog.length > 500) {
      safetyAuditLog.splice(0, safetyAuditLog.length - 500);
    }

    if (safetyResult.decision === 'BLOCKED' || safetyResult.decision === 'WARNING') {
      res.status(422).json({
        error: safetyResult.alertMessage,
        safety: {
          decision: safetyResult.decision,
          title: safetyResult.alertTitle,
          message: safetyResult.alertMessage,
        },
      });
      return;
    }

    const now = new Date().toISOString();
    let conversation = store.conversations.find((c) => c.id === expectedConvId);
    if (!conversation) {
      conversation = {
        id: expectedConvId,
        participantIds: [authUserId, receiverId].sort(),
        createdAt: now,
        lastMessageAt: now,
      };
      store.conversations.push(conversation);
    } else {
      if (!conversation.participantIds.includes(authUserId)) {
        res.status(403).json({ error: 'Access denied: not a participant in this conversation.' });
        return;
      }
      conversation.lastMessageAt = now;
    }

    const receiverOnline = (activeSockets.get(receiverId)?.size || 0) > 0;
    const message: ServerMessage = {
      id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      conversationId: conversation.id,
      senderId: authUserId,
      receiverId,
      content,
      sentAt: now,
      readStatus: receiverOnline ? 'delivered' : 'sent',
    };

    store.messages.push(message);
    saveChatStore(storePath, store);

    for (const pid of conversation.participantIds) {
      sendToUser(pid, {
        type: 'chat:message',
        conversation,
        message,
      });
    }

    res.status(201).json({ conversation, message });
  });

  // AI-powered semantic question analysis & recommendation against stored answered Ask an Alum records
  app.post('/api/qa/recommend', requireChatAuth, async (req: AuthedRequest, res: Response) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const rawCandidates = Array.isArray(req.body?.candidates) ? req.body.candidates : [];

    if (title.length < 3 || title.length > 300) {
      res.status(400).json({ error: 'Please enter a clear question title (3 to 300 characters).' });
      return;
    }
    if (description.length > 2000) {
      res.status(400).json({ error: 'Question details must be 2000 characters or fewer.' });
      return;
    }

    interface CandidateInput {
      id: string;
      title: string;
      category: string;
      description: string;
      answerSummaries: string[];
    }

    const candidates: CandidateInput[] = (rawCandidates as unknown[])
      .slice(0, 60)
      .filter(
        (c: unknown): c is Record<string, unknown> =>
          Boolean(c && typeof c === 'object' && typeof (c as Record<string, unknown>).id === 'string')
      )
      .map((c: Record<string, unknown>) => ({
        id: String(c.id).slice(0, 64),
        title: String(c.title || '').slice(0, 300),
        category: String(c.category || '').slice(0, 80),
        description: String(c.description || '').slice(0, 500),
        answerSummaries: Array.isArray(c.answerSummaries)
          ? c.answerSummaries.slice(0, 5).map((a: unknown) => String(a).slice(0, 500))
          : [],
      }))
      .filter((c: CandidateInput) => Boolean(c.id && c.title && c.answerSummaries.length > 0));

    if (candidates.length === 0) {
      res.json({
        analysis: {
          topic: category || 'General Guidance',
          intent: title,
          keywords: [],
        },
        recommendations: [],
      });
      return;
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error:
          'AI answer recommendation requires GEMINI_API_KEY configured on the server in Settings > Secrets.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const promptPayload = {
      studentQuestion: {
        category,
        title,
        details: description,
      },
      previouslyAnsweredQuestions: candidates,
    };

    const callGemini = () =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify(promptPayload),
        config: {
          systemInstruction:
            'You are a semantic question-matching analyzer for the MSGI One Ask an Alum forum. Analyze the student question to extract topic, intent, and keywords. Compare the student question semantically against ONLY the provided previouslyAnsweredQuestions list, recognizing shared meaning and intent even when different wording is used. Score relevanceScore from 0 to 100 and return only meaningful matches (relevanceScore >= 45) ordered from highest to lowest. Never invent questionIds and never generate answers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topic: {
                type: Type.STRING,
                description: 'Concise 2 to 5 word topic of the student question.',
              },
              intent: {
                type: Type.STRING,
                description: 'Brief sentence summarizing what the student is asking for.',
              },
              keywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 6 relevant keywords or concepts.',
              },
              matches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    questionId: {
                      type: Type.STRING,
                      description: 'Exact id from previouslyAnsweredQuestions.',
                    },
                    relevanceScore: {
                      type: Type.INTEGER,
                      description: 'Semantic relevance score between 0 and 100.',
                    },
                    matchReason: {
                      type: Type.STRING,
                      description: 'Short explanation of why the previous question matches.',
                    },
                  },
                  required: ['questionId', 'relevanceScore', 'matchReason'],
                },
              },
            },
            required: ['topic', 'intent', 'keywords', 'matches'],
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

    try {
      let response;
      try {
        response = await callGemini();
      } catch (firstErr: unknown) {
        const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
        if (/API_KEY_INVALID|PERMISSION_DENIED|403|400|404/i.test(msg)) {
          throw firstErr;
        }
        await new Promise((r) => setTimeout(r, 400));
        response = await callGemini();
      }

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        topic?: string;
        intent?: string;
        keywords?: string[];
        matches?: Array<{
          questionId?: string;
          relevanceScore?: number;
          matchReason?: string;
        }>;
      };

      const validIds = new Set(candidates.map((c) => c.id));
      const seen = new Set<string>();
      const recommendations = (Array.isArray(parsed.matches) ? parsed.matches : [])
        .filter((m) => {
          const qid = typeof m.questionId === 'string' ? m.questionId.trim() : '';
          const score = typeof m.relevanceScore === 'number' ? m.relevanceScore : 0;
          if (!qid || !validIds.has(qid) || seen.has(qid) || score < 45) return false;
          seen.add(qid);
          return true;
        })
        .map((m) => ({
          questionId: m.questionId!.trim(),
          relevanceScore: Math.max(45, Math.min(100, Math.round(Number(m.relevanceScore)))),
          matchReason:
            typeof m.matchReason === 'string' && m.matchReason.trim()
              ? m.matchReason.trim().slice(0, 220)
              : 'Semantically related to your question topic and intent.',
        }))
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, 5);

      res.json({
        analysis: {
          topic:
            typeof parsed.topic === 'string' && parsed.topic.trim()
              ? parsed.topic.trim()
              : category || 'General Guidance',
          intent:
            typeof parsed.intent === 'string' && parsed.intent.trim() ? parsed.intent.trim() : title,
          keywords: Array.isArray(parsed.keywords)
            ? parsed.keywords.slice(0, 6).map((k) => String(k))
            : [],
        },
        recommendations,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
        res.status(502).json({
          code: 'AI_KEY_INVALID',
          error:
            'The server Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
        res.status(429).json({
          code: 'AI_QUOTA_EXCEEDED',
          error: 'AI recommendation quota limit reached. Please try again shortly or submit your question directly.',
        });
        return;
      }
      res.status(502).json({
        code: 'AI_SERVICE_ERROR',
        error: 'Unable to complete AI semantic matching right now. You can still submit your question directly.',
      });
    }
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
