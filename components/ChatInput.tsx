import React, { useState } from 'react';
import { SendIcon } from './icons/SendIcon';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex-shrink-0">
      <form onSubmit={handleSubmit} className="flex items-start gap-3">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="تحدث مع المؤلف... (مثال: اجعل النهاية أكثر سعادة)"
          rows={1}
          className="flex-grow w-full bg-[var(--color-bg-parchment)] border themed-border rounded-md p-3 themed-text-primary themed-ring-focus focus:ring-2 focus:border-[var(--color-accent)] transition-colors duration-200 themed-placeholder shadow-inner"
          disabled={isLoading}
          style={{ minHeight: '48px' }} // Set a min-height to match button
        />
        <button
          type="submit"
          disabled={isLoading || !message.trim()}
          className="flex-shrink-0 themed-accent-bg font-bold p-3 rounded-lg transition-all duration-300 transform hover:scale-105 themed-shadow-md border themed-border h-[48px] w-[48px] flex items-center justify-center"
          aria-label="إرسال رسالة"
        >
          {isLoading ? (
            <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <SendIcon className="w-6 h-6" />
          )}
        </button>
      </form>
    </div>
  );
};
