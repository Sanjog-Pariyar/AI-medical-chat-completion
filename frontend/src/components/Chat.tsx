'use client';

import React, { useEffect, useRef, CSSProperties } from 'react';
import type { Session, Message } from '@/types';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { LoadingIndicator } from './LoadingIndicator';

interface ChatProps {
  sessions: Session[];
  currentSession: Session | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  onNewChat: () => void;
  onSelectSession: (session: Session) => void;
  onSendMessage: (content: string) => void;
}

export function Chat({
  sessions,
  currentSession,
  messages,
  isLoading,
  error,
  onNewChat,
  onSelectSession,
  onSendMessage,
}: ChatProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <button onClick={onNewChat} style={styles.newChatButton}>
          + New Chat
        </button>
        <div style={styles.sessionsList}>
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session)}
              style={{
                ...styles.sessionItem,
                backgroundColor:
                  currentSession?.id === session.id ? '#374151' : 'transparent',
              }}
            >
              {session.title}
            </button>
          ))}
        </div>
      </aside>

      <main style={styles.chatArea}>
        {error && (
          <div style={styles.errorBanner}>
            {error}
          </div>
        )}

        <div style={styles.messagesContainer}>
          {!currentSession && !isLoading && (
            <div style={styles.welcome}>
              <h1 style={styles.welcomeTitle}>Medical Information Assistant</h1>
              <p style={styles.welcomeText}>
                Ask questions about diseases, symptoms, treatments, and general health topics.
                Remember to consult a healthcare professional for medical advice.
              </p>
              <button onClick={onNewChat} style={styles.startButton}>
                Start a conversation
              </button>
            </div>
          )}

          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}

          <LoadingIndicator isLoading={isLoading} />
          <div ref={messagesEndRef} />
        </div>

        <ChatInput onSend={onSendMessage} isLoading={isLoading} />
      </main>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100vh',
    backgroundColor: '#111827',
    color: 'white',
  },
  sidebar: {
    width: '280px',
    borderRight: '1px solid #374151',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#1f2937',
  },
  newChatButton: {
    margin: '1rem',
    padding: '0.75rem',
    borderRadius: '0.5rem',
    border: '1px solid #4b5563',
    backgroundColor: 'transparent',
    color: 'white',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  sessionsList: {
    flex: 1,
    overflowY: 'auto',
    padding: '0 0.5rem',
  },
  sessionItem: {
    width: '100%',
    padding: '0.75rem 1rem',
    marginBottom: '0.25rem',
    borderRadius: '0.5rem',
    border: 'none',
    textAlign: 'left',
    color: '#d1d5db',
    cursor: 'pointer',
    fontSize: '0.9rem',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  chatArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '1rem',
    paddingBottom: '6rem',
  },
  errorBanner: {
    backgroundColor: '#dc2626',
    color: 'white',
    padding: '0.75rem 1rem',
    textAlign: 'center',
  },
  welcome: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    padding: '2rem',
  },
  welcomeTitle: {
    fontSize: '2rem',
    fontWeight: 700,
    marginBottom: '1rem',
    background: 'linear-gradient(90deg, #60a5fa, #a78bfa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  welcomeText: {
    color: '#9ca3af',
    maxWidth: '500px',
    marginBottom: '2rem',
    lineHeight: 1.6,
  },
  startButton: {
    padding: '0.75rem 1.5rem',
    borderRadius: '9999px',
    border: 'none',
    backgroundColor: '#3b82f6',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
  },
};
