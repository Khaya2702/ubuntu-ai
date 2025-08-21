import React, { useRef, useEffect } from 'react';
import ConversationArea from './ConversationArea';
import MessageInput from './MessageInput';
import type { useConversation } from '../hooks/useConversation';
import { useVoice } from '../hooks/useVoice';

interface ChatWindowProps {
    conversationHook: ReturnType<typeof useConversation>;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ conversationHook }) => {
    const { state, addUserMessage, setInteractionMode, isBotTyping } = conversationHook;
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    const voiceHook = useVoice({
        onSpeechResult: (transcript) => {
            addUserMessage(transcript);
        },
        language: state.userLanguage
    });

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [state.conversationHistory]);

    useEffect(() => {
        if (state.interactionMode === 'voice' && state.userLanguage) {
            const lastMessage = state.conversationHistory[state.conversationHistory.length - 1];
            if (lastMessage && lastMessage.role === 'bot') {
                voiceHook.speak(lastMessage.text);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state.conversationHistory, state.interactionMode, state.userLanguage]);

    const handleModeToggle = () => {
        const newMode = state.interactionMode === 'chat' ? 'voice' : 'chat';
        setInteractionMode(newMode);
        if (newMode === 'chat' && voiceHook.isListening) {
            voiceHook.stopListening();
        }
    };
    
    return (
        <div className="flex flex-col flex-grow bg-whatsapp-bg bg-opacity-80 backdrop-blur-sm shadow-inner overflow-hidden rounded-b-lg">
            <ConversationArea
                history={state.conversationHistory}
            />
            <div ref={endOfMessagesRef} />
            <MessageInput
                onSendMessage={addUserMessage}
                isBotTyping={isBotTyping}
                interactionMode={state.interactionMode}
                onModeToggle={handleModeToggle}
                voiceHook={voiceHook}
                disabled={state.currentStep === 'complete' || state.currentStep === 'deleted'}
            />
            <footer className="bg-gray-100 bg-opacity-70 p-2 text-center text-xs text-gray-600">
                <div className="flex items-center justify-center gap-4">
                    <span>🇿🇦 Data Hosted in Cape Town</span>
                    <span>🔒 POPIA Compliant</span>
                    <span>🗑️ Type 'DELETE' to erase</span>
                </div>
            </footer>
        </div>
    );
};

export default ChatWindow;