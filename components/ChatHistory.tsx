import React, { useEffect, useRef } from 'react';
import type { ChatMessage } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { UserIcon } from './icons/UserIcon';

interface ChatHistoryProps {
  history: ChatMessage[];
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({ history }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  return (
    <div className="flex-grow overflow-y-auto pr-2 space-y-4">
      {history.map((message, index) => (
        <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
          {message.role === 'model' && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full themed-accent-bg flex items-center justify-center">
              <SparklesIcon className="w-5 h-5" />
            </div>
          )}
          <div
            className={`max-w-md p-3 rounded-lg themed-text-primary ${
              message.role === 'user'
                ? 'bg-[var(--color-accent-soft)]'
                : 'bg-[var(--color-bg-parchment)] shadow-sm'
            }`}
          >
            <p className="text-sm whitespace-pre-wrap">{message.text}</p>
          </div>
           {message.role === 'user' && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-accent-soft)] flex items-center justify-center">
              <UserIcon className="w-5 h-5 themed-accent-text" />
            </div>
          )}
        </div>
      ))}
      <div ref={endOfMessagesRef} />
    </div>
  );
};
