import React from 'react';
import { ChatHistory } from './ChatHistory';
import { ChatInput } from './ChatInput';
import type { ChatMessage } from '../types';

interface ChatContainerProps {
  history: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({ history, onSendMessage, isLoading }) => {
  return (
    <div className="themed-bg-secondary p-4 rounded-lg themed-shadow-lg themed-border border-2 flex flex-col gap-4 max-h-[400px]">
      <h3 className="text-lg font-bold themed-text-primary text-center flex-shrink-0">المحادثة مع المؤلف</h3>
      <ChatHistory history={history} />
      <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} />
    </div>
  );
};
