'use client';

import React, { useState, useRef, useEffect, CSSProperties } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSend(message.trim());
      setMessage('');
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.inputWrapper}>
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about a disease or medical condition..."
          style={styles.textarea}
          rows={1}
          disabled={isLoading}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <button
          type="submit"
          disabled={!message.trim() || isLoading}
          style={{
            ...styles.button,
            opacity: !message.trim() || isLoading ? 0.5 : 1,
          }}
        >
          {isLoading ? '...' : 'Send'}
        </button>
      </div>
    </form>
  );
}

const styles: Record<string, CSSProperties> = {
  form: {
    padding: '1rem',
    borderTop: '1px solid #374151',
    backgroundColor: '#1f2937',
  },
  inputWrapper: {
    display: 'flex',
    gap: '0.5rem',
    maxWidth: '800px',
    margin: '0 auto',
  },
  textarea: {
    flex: 1,
    padding: '0.75rem 1rem',
    borderRadius: '1.5rem',
    border: 'none',
    backgroundColor: '#374151',
    color: 'white',
    fontSize: '1rem',
    fontFamily: 'inherit',
    resize: 'none',
    outline: 'none',
    maxHeight: '150px',
    overflowY: 'auto',
  },
  button: {
    padding: '0.75rem 1.5rem',
    borderRadius: '1.5rem',
    border: 'none',
    backgroundColor: '#3b82f6',
    color: 'white',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
};
