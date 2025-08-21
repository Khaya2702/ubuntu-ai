import { useState, useCallback, useEffect, useRef } from 'react';
import { Role, Language } from '../types';
import type { ConversationState, Message, Persona } from '../types';
import { translations, conversationSteps } from '../constants';
import { businessConfig } from '../config';
import { useLlm } from './useLlm';

const createInitialState = (): ConversationState => ({
  interactionMode: 'chat',
  currentStep: 'consent',
  userLanguage: null,
  consentGiven: null,
  voiceSessionActive: false,
  leadData: {},
  conversationHistory: [],
  currentQuestionIndex: 0,
});

export const useConversation = () => {
  const [state, setState] = useState<ConversationState>(createInitialState());
  const [isBotTyping, setIsBotTyping] = useState(false);
  const messageCounter = useRef(0);
  const llm = useLlm();

  const addMessage = useCallback((text: string, role: Role) => {
    messageCounter.current += 1;
    const newMessage: Message = {
      id: messageCounter.current,
      role,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setState(prevState => ({
      ...prevState,
      conversationHistory: [...prevState.conversationHistory, newMessage],
    }));
    return newMessage;
  }, []);

  const addBotMessage = useCallback((key: string, lang: Language, replacements?: Record<string, string | null>) => {
    let text = translations[lang][key] || translations[Language.ENGLISH][key];
    text = text.replace(/{businessName}/g, businessConfig.name);
    if (replacements) {
        Object.entries(replacements).forEach(([placeholder, value]) => {
            text = text.replace(new RegExp(`{${placeholder}}`, 'g'), value ?? '');
        });
    }
    return addMessage(text, Role.BOT);
  }, [addMessage]);
  
  const processRuleBasedResponse = useCallback(() => {
    setIsBotTyping(true);
    setTimeout(() => {
        setIsBotTyping(false);
        const currentStep = state.currentStep;
        const currentLang = state.userLanguage || Language.ENGLISH;
        
        switch (currentStep) {
            case 'consent':
                if (state.conversationHistory.length === 0) {
                    addBotMessage('greeting', Language.ENGLISH);
                }
                break;
            case 'language':
                 addBotMessage('language_prompt', currentLang);
                break;
            default:
                break;
        }
    }, 1000);
  }, [state.currentStep, state.userLanguage, state.conversationHistory.length, addBotMessage]);
  

  const addUserMessage = useCallback(async (text: string) => {
    const userMessage = addMessage(text, Role.USER);
    const currentState = { ...state, conversationHistory: [...state.conversationHistory, userMessage] };
    
    const lowerText = text.toLowerCase();
    if (lowerText === 'delete') {
        setState(prev => ({ ...createInitialState(), currentStep: 'deleted', conversationHistory: prev.conversationHistory }));
        setTimeout(() => addBotMessage( 'deleted', state.userLanguage || Language.ENGLISH), 500);
        return;
    }

    switch (currentState.currentStep) {
        case 'consent': {
            const consentGiven = lowerText.includes('yes') || lowerText.includes('yebo');
            const nextStep = conversationSteps.consent.next!;
            addBotMessage(consentGiven ? 'consent_yes' : 'consent_no', Language.ENGLISH);
            if (consentGiven) {
              setState(prev => ({ ...prev, consentGiven: true, currentStep: nextStep }));
            } else {
              setState(prev => ({ ...prev, consentGiven: false }));
            }
            break;
        }
        case 'language': {
            let lang = currentState.userLanguage;
            if (text.includes('1') || lowerText.includes('english')) {
                lang = Language.ENGLISH;
                addBotMessage('language_confirm_en', Language.ENGLISH);
            } else if (text.includes('2') || lowerText.includes('zulu')) {
                lang = Language.ZULU;
                addBotMessage('language_confirm_zu', Language.ZULU);
            }
            const nextStep = conversationSteps.language.next!;
            setState(prev => ({...prev, userLanguage: lang, currentStep: nextStep}));
            break;
        }
        case 'capture_data':
        case 'confirmation': {
            setIsBotTyping(true);
            const llmResponse = await llm.generateResponse(currentState);
            setIsBotTyping(false);
            if (llmResponse) {
                addMessage(llmResponse.responseText, Role.BOT);
                setState(prev => ({
                    ...prev,
                    leadData: llmResponse.updatedLeadData,
                    currentStep: llmResponse.nextStep,
                }));

                // Handle completion
                if (llmResponse.nextStep === 'complete') {
                    setTimeout(() => addBotMessage('confirmation_yes', currentState.userLanguage!), 1000);
                }
            } else {
                 addBotMessage('fallback', currentState.userLanguage || Language.ENGLISH);
            }
            break;
        }
    }
  }, [addMessage, state, addBotMessage, llm]);

  useEffect(() => {
    const lastMessage = state.conversationHistory[state.conversationHistory.length - 1];
    const isLlmStep = state.currentStep === 'capture_data' || state.currentStep === 'confirmation';
    
    // Initial greeting
    if (state.conversationHistory.length === 0 && state.currentStep === 'consent') {
        processRuleBasedResponse();
    } 
    // Handle transitions from rule-based to LLM
    else if (lastMessage && lastMessage.role === Role.BOT && isLlmStep) {
      const justSwitchedToLlm = state.conversationHistory.some(m => m.text.includes(translations.en.language_confirm_en) || m.text.includes(translations.zu.language_confirm_zu));
      if(justSwitchedToLlm && state.conversationHistory.filter(m => m.role === Role.BOT).length < 4) { // Heuristic to start LLM
          addUserMessage("Hello, I'm ready to begin."); // Kickstart LLM
      }
    }
    // Handle rule-based steps after user input
    else if (lastMessage && lastMessage.role === Role.USER && !isLlmStep) {
        processRuleBasedResponse();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, state.conversationHistory.length]);

  const reset = useCallback(() => {
    messageCounter.current = 0;
    const initialState = createInitialState();
    setState(initialState);
  }, []);

  const loadPersona = useCallback((persona: Persona) => {
    const newInitialState = createInitialState();
    const mergedState = { ...newInitialState, ...persona.initialState };
    messageCounter.current = mergedState.conversationHistory?.length || 0;
    setState(mergedState);
  }, []);

  const setInteractionMode = useCallback((mode: 'chat' | 'voice') => {
    setState(prevState => ({ ...prevState, interactionMode: mode }));
  }, []);

  // Effect to automatically start conversation after loading a persona or resetting
  useEffect(() => {
      if(state.conversationHistory.length === 0 && state.currentStep === 'consent') {
        processRuleBasedResponse();
      } else if (state.currentStep === 'capture_data' && state.conversationHistory.filter(m => m.role === Role.BOT).length < 2) {
        // Kickstart LLM for personas that start directly in capture_data
        addUserMessage("Hi, let's start.");
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, state.conversationHistory.length, state.userLanguage]);


  return { state, addUserMessage, reset, loadPersona, isBotTyping, setInteractionMode };
};