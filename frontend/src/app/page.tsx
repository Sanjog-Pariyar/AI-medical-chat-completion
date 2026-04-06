'use client';

import { Chat } from '@/components/Chat';
import { useChat } from '@/hooks/useChat';

export default function Home() {
  const {
    sessions,
    currentSession,
    messages,
    isLoading,
    error,
    startNewChat,
    selectSession,
    sendUserMessage,
  } = useChat();

  return (
    <Chat
      sessions={sessions}
      currentSession={currentSession}
      messages={messages}
      isLoading={isLoading}
      error={error}
      onNewChat={startNewChat}
      onSelectSession={selectSession}
      onSendMessage={sendUserMessage}
    />
  );
}
