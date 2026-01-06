
import React from 'react';
import { ChatMessage } from '../types';

interface ChatMessageBubbleProps {
  message: ChatMessage;
}

/**
 * Renders a single chat message as a bubble.
 */
const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const bubbleClasses = isUser
    ? 'bg-blue-500 text-white self-end rounded-br-none'
    : 'bg-gray-200 text-gray-800 self-start rounded-bl-none';
  const textClasses = message.isCode
    ? 'font-mono text-sm break-all bg-yellow-100 text-yellow-800 p-2 rounded'
    : 'text-base';

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] px-4 py-2 my-1 rounded-xl shadow-sm ${bubbleClasses}`}
      >
        <p className={textClasses}>{message.text}</p>
      </div>
    </div>
  );
};

export default ChatMessageBubble;
