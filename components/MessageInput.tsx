
import React, { useState } from 'react';
import type { useVoice } from '../hooks/useVoice';
import { SendIcon, MicIcon, StopIcon, ChatIcon } from './icons';

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  isBotTyping: boolean;
  interactionMode: 'chat' | 'voice';
  onModeToggle: () => void;
  voiceHook: ReturnType<typeof useVoice>;
  disabled: boolean;
}

const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  isBotTyping,
  interactionMode,
  onModeToggle,
  voiceHook,
  disabled
}) => {
  const [inputValue, setInputValue] = useState('');
  const { isListening, startListening, stopListening } = voiceHook;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isBotTyping && !disabled) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };
  
  const handleMicClick = () => {
    if (disabled) return;
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="p-4 bg-gray-100 bg-opacity-80 border-t border-gray-200">
        {isBotTyping && <div className="text-sm text-gray-500 mb-2 italic">Ubuntu AI is typing...</div>}
      <div className="flex items-center gap-2">
        {interactionMode === 'chat' ? (
          <form onSubmit={handleSubmit} className="flex-grow flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={disabled ? "Conversation ended." : "Type a message..."}
              className="w-full p-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-whatsapp-green-light"
              disabled={isBotTyping || disabled}
            />
            <button
              type="submit"
              className="bg-whatsapp-green text-white p-3 rounded-full hover:bg-whatsapp-green-light disabled:bg-gray-400 transition-colors"
              disabled={isBotTyping || !inputValue.trim() || disabled}
            >
              <SendIcon />
            </button>
          </form>
        ) : (
          <div className="w-full flex justify-center">
             <button
                onClick={handleMicClick}
                className={`p-4 rounded-full text-white transition-all duration-300 ${isListening ? 'bg-red-500 animate-pulse' : 'bg-whatsapp-green-light hover:bg-whatsapp-green'}`}
                disabled={disabled}
            >
                {isListening ? <StopIcon /> : <MicIcon />}
            </button>
          </div>
        )}
         <button
            onClick={onModeToggle}
            title={interactionMode === 'chat' ? 'Switch to Voice Mode' : 'Switch to Chat Mode'}
            className="p-3 text-gray-600 hover:bg-gray-200 rounded-full"
            disabled={disabled}
          >
           {interactionMode === 'chat' ? <MicIcon /> : <ChatIcon />}
          </button>
      </div>
    </div>
  );
};

export default MessageInput;
