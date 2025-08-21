export enum Role {
  USER = 'user',
  BOT = 'bot',
  SYSTEM = 'system',
}

export enum Language {
  ENGLISH = 'en',
  ZULU = 'zu',
}

export type ConversationStep = 'consent' | 'language' | 'capture_data' | 'confirmation' | 'complete' | 'deleted';

export type LeadData = Record<string, string | null>;

export interface Message {
  id: number;
  role: Role;
  text: string;
  timestamp: string;
}

export interface ConversationState {
  interactionMode: 'chat' | 'voice';
  currentStep: ConversationStep;
  userLanguage: Language | null;
  consentGiven: boolean | null;
  voiceSessionActive: boolean;
  leadData: LeadData;
  conversationHistory: Message[];
  currentQuestionIndex: number;
}

export interface Persona {
    name: string;
    description: string;
    initialState: Partial<ConversationState>;
}