import React from 'react';
import type { Message } from '../types';
import { Role } from '../types';

interface ConversationAreaProps {
  history: Message[];
}

const ConversationArea: React.FC<ConversationAreaProps> = ({ history }) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {history.map((msg) => (
        <div key={msg.id} className={`flex ${msg.role === Role.USER ? 'justify-end' : 'justify-start'}`}>
          {msg.role === Role.SYSTEM ? (
            <div className="text-center w-full my-2">
              <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">{msg.text}</span>
            </div>
          ) : (
            <div
              className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl shadow ${
                msg.role === Role.USER
                  ? 'bg-whatsapp-user-msg rounded-br-none'
                  : 'bg-whatsapp-bot-msg rounded-bl-none'
              }`}
            >
              <p className="text-sm text-gray-800 whitespace-pre-wrap">{msg.text}</p>
              <p className="text-right text-xs text-gray-400 mt-1">{msg.timestamp}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ConversationArea;