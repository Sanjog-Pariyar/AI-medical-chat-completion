'use client';

import { useState, useCallback, useEffect } from 'react';
import type { Session, Message } from '@/types';
import { getSessions, getMessages, sendMessage, createSession } from '@/lib/api';

export function useChat() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      const data = await getSessions();
      setSessions(data.sessions);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    }
  }, []);

  const loadMessages = useCallback(async (sessionId: string) => {
    try {
      const data = await getMessages(sessionId);
      setMessages(data.messages);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  }, []);

  const startNewChat = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const session = await createSession();
      setCurrentSession(session);
      setMessages([]);
      await loadSessions();
    } catch (err) {
      setError('Failed to create new chat');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [loadSessions]);

  const selectSession = useCallback(async (session: Session) => {
    setCurrentSession(session);
    setIsLoading(true);
    setError(null);
    try {
      await loadMessages(session.id);
    } catch (err) {
      setError('Failed to load messages');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [loadMessages]);

  const sendUserMessage = useCallback(async (content: string) => {
    if (!currentSession) {
      await startNewChat();
      return sendUserMessage(content);
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await sendMessage(currentSession.id, content);
      setMessages((prev) => [
        ...prev,
        response.user_message,
        response.assistant_message,
      ]);
      await loadSessions();
    } catch (err) {
      setError('Failed to send message');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [currentSession, startNewChat, loadSessions]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  return {
    sessions,
    currentSession,
    messages,
    isLoading,
    error,
    startNewChat,
    selectSession,
    sendUserMessage,
    loadSessions,
  };
}
