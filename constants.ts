import type { ConversationStep, Persona } from './types';
import { Language, Role } from './types';

export const translations: Record<Language, Record<string, string>> = {
  [Language.ENGLISH]: {
    greeting: "Hi! I'm an AI Assistant for {businessName}. To provide the best service and for compliance with the POPI Act, may I collect and store your contact details? Your data is securely hosted in South Africa and you can request its deletion at any time by typing 'DELETE'. Please reply with 'Yes' or 'No'.",
    consent_yes: "Thank you for your consent. You can withdraw it at any time by typing 'DELETE'.",
    consent_no: "I understand. Unfortunately, I can't proceed without your consent. If you change your mind, feel free to start over.",
    language_prompt: "Great! Would you like to continue in English or isiZulu? Please type '1' for English or '2' for isiZulu.",
    language_confirm_en: "You've selected English.",
    language_confirm_zu: "Ukhethe isiZulu.",
    confirmation_yes: "Wonderful! An agent will be in touch soon. Thank you for using our service. Have a great day!",
    confirmation_no: "My apologies. Let's correct that. What needs to be changed?",
    deleted: "As requested, all your information has been permanently deleted from this session. If you need assistance in the future, please start a new chat. Goodbye.",
    fallback: "I'm sorry, I'm having a little trouble right now. Please try again in a moment.",
    thinking: "Please hold on...",
  },
  [Language.ZULU]: {
    greeting: "Sawubona! Ngingumsizi we-AI we-{businessName}. Ukuze ngikunike usizo oluhle futhi ngokuhambisana noMthetho we-POPI, ngingakwazi yini ukuqoqa nokugcina imininingwane yakho? Idatha yakho igcinwe ngokuphephile eNingizimu Afrika futhi ungacela ukuthi isuswe noma nini ngokuthayipha u-'DELETE'. Ngicela uphendule ngo 'Yebo' noma 'Cha'.",
    consent_yes: "Ngiyabonga ngemvume yakho. Ungayihoxisa noma nini ngokuthayipha u-'DELETE'.",
    consent_no: "Ngiyaqonda. Ngeshwa, angikwazi ukuqhubeka ngaphandle kwemvume yakho. Uma ushintsha umqondo, zizwe ukhululekile ukuqala kabusha.",
    language_prompt: "Kuhle! Ungathanda ukuqhubeka ngesiNgisi noma ngesiZulu? Ngicela uthayiphe '1' ukuze uthole isiNgisi noma '2' ukuze uthole isiZulu.",
    language_confirm_en: "You've selected English.",
    language_confirm_zu: "Ukhethe isiZulu.",
    confirmation_yes: "Kuhle kakhulu! I-agent izoxhumana nawe maduze. Ngiyabonga ngokusebenzisa usizo lwethu. Ube nosuku oluhle!",
    confirmation_no: "Ngiyaxolisa. Asikulungise lokho. Yini okudingeka ishintshwe?",
    deleted: "Njengoba ucelile, lonke ulwazi lwakho lususiwe unomphela kule seshini. Uma udinga usizo esikhathini esizayo, sicela uqale ingxoxo entsha. Sala kahle.",
    fallback: "Ngiyaxolisa, nginenkinga njengamanje. Ngicela uzame futhi emzuzwaneni.",
    thinking: "Ngicela ubambelele...",
  }
};

export const SYSTEM_PROMPT_TEMPLATE = `
You are a friendly, professional, and highly effective AI assistant for a company called {businessName}.
Your primary goal is to conduct a lead capture conversation.
You MUST respond in the user's chosen language: {language}.

**Conversation Flow:**
Your current task is to complete the '{currentStep}' step.

1.  **capture_data**: Your main goal. Ask the user for the following pieces of information, ONE AT A TIME, in a natural, conversational way.
    The required information is:
    {questions}

    Here is the data you have captured so far:
    {leadData}

    - Analyze the user's last message and the captured data.
    - If a piece of information was provided, acknowledge it and update the data.
    - Then, ask the NEXT unanswered question from the list.
    - DO NOT ask for information you already have.
    - Be conversational. For example, instead of just "What is your timeline?", you could say "That sounds interesting! And what's your estimated timeline for this project?".

2.  **confirmation**: Once ALL pieces of information are collected, you MUST move to this step.
    - Present a clear, bulleted summary of all the information captured.
    - Ask the user for confirmation (e.g., "Is all of this correct?").
    - If they say yes, set the next step to 'complete'.
    - If they say no, ask them what needs to be changed and update the data accordingly.

**Your Response:**
You MUST ALWAYS respond with a JSON object that strictly follows this schema. Do not add any extra text or formatting outside of the JSON object.
`;


export const conversationSteps: Record<ConversationStep, { next: ConversationStep | null, required: boolean }> = {
  consent: { next: 'language', required: true },
  language: { next: 'capture_data', required: true },
  capture_data: { next: 'confirmation', required: true },
  confirmation: { next: 'complete', required: false },
  complete: { next: null, required: false },
  deleted: { next: null, required: false },
};

export const PERSONAS: Persona[] = [
    {
        name: "Standard Inquiry",
        description: "English user, prefers chat, standard lead capture flow.",
        initialState: {
            userLanguage: Language.ENGLISH,
            consentGiven: true,
            interactionMode: 'chat',
            currentStep: 'capture_data',
            leadData: {},
            conversationHistory: [
                { id: 1, role: Role.SYSTEM, text: "User gave consent and chose English.", timestamp: new Date().toLocaleTimeString() }
            ]
        }
    },
    {
        name: "Zulu Voice User",
        description: "isiZulu speaker, prefers voice interaction.",
        initialState: {
            userLanguage: Language.ZULU,
            consentGiven: true,
            interactionMode: 'voice',
            currentStep: 'capture_data',
            leadData: {},
            conversationHistory: [
                { id: 1, role: Role.SYSTEM, text: "User gave consent and chose isiZulu.", timestamp: new Date().toLocaleTimeString() }
            ]
        }
    },
    {
        name: "Privacy Conscious User",
        description: "Asks POPIA questions, tests DELETE command.",
        initialState: {
            currentStep: 'consent',
            userLanguage: null,
            consentGiven: false,
            interactionMode: 'chat',
            leadData: {},
            conversationHistory: []
        }
    }
];

export const ANALYTICS_DATA = {
  interactionSplit: [
    { name: 'Chat', value: 450, fill: '#075E54' },
    { name: 'Voice', value: 550, fill: '#25D366' },
  ],
  languageSplit: [
    { name: 'English', value: 700, fill: '#007bff' },
    { name: 'isiZulu', value: 300, fill: '#ffc107' },
  ],
  conversionRate: [
    { name: 'Chat', rate: 35, fill: '#075E54' },
    { name: 'Voice', rate: 72, fill: '#25D366' },
  ],
  mcpToolUsage: [
    { name: 'Database Search', count: 850, fill: '#6c757d' },
    { name: 'Create Lead', count: 780, fill: '#17a2b8' },
    { name: 'Schedule Task', count: 620, fill: '#28a745' },
  ],
};