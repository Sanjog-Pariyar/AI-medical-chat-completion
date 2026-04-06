import type { Session, Message, SendMessageResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function createSession(): Promise<Session> {
  const res = await fetch(`${API_URL}/api/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error('Failed to create session');
  const data = await res.json();
  return {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function getSessions(): Promise<{ sessions: Session[] }> {
  const res = await fetch(`${API_URL}/api/sessions`);
  if (!res.ok) throw new Error('Failed to fetch sessions');
  return res.json();
}

export async function getMessages(sessionId: string): Promise<{ messages: Message[] }> {
  const res = await fetch(`${API_URL}/api/sessions/${sessionId}/messages`);
  if (!res.ok) throw new Error('Failed to fetch messages');
  return res.json();
}

export async function sendMessage(
  sessionId: string,
  content: string
): Promise<SendMessageResponse> {
  const res = await fetch(`${API_URL}/api/sessions/${sessionId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error('Failed to send message');
  return res.json();
}

export async function healthCheck(): Promise<{ status: string; ollama: string }> {
  const res = await fetch(`${API_URL}/health`);
  if (!res.ok) throw new Error('Failed to check health');
  return res.json();
}
