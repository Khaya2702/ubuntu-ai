import { useCallback, useRef } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import type { ConversationState, LeadData, Message } from '../types';
import { Role } from '../types';
import { businessConfig } from '../config';
import { SYSTEM_PROMPT_TEMPLATE } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface LlmResponse {
  responseText: string;
  updatedLeadData: LeadData;
  nextStep: ConversationState['currentStep'];
}

export const useLlm = () => {
  const isGenerating = useRef(false);

  const generateResponse = useCallback(async (currentState: ConversationState): Promise<LlmResponse | null> => {
    if (isGenerating.current) {
        console.warn("LLM generation already in progress.");
        return null;
    }
    isGenerating.current = true;

    try {
      const { userLanguage, currentStep, leadData, conversationHistory } = currentState;
      
      const questionsString = businessConfig.leadCaptureQuestions
        .map(q => `- ${q.key} (${q.promptKey})`)
        .join('\n');
      
      const systemInstruction = SYSTEM_PROMPT_TEMPLATE
        .replace('{businessName}', businessConfig.name)
        .replace('{language}', userLanguage === 'zu' ? 'isiZulu' : 'English')
        .replace('{currentStep}', currentStep)
        .replace('{questions}', questionsString)
        .replace('{leadData}', JSON.stringify(leadData, null, 2));

      // Define the response schema
      const leadDataProperties: Record<string, { type: Type, description: string }> = {};
      businessConfig.leadCaptureQuestions.forEach(q => {
        leadDataProperties[q.key] = { type: Type.STRING, description: `The user's response for ${q.key}` };
      });

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          responseText: { type: Type.STRING, description: "The conversational, natural language response to show to the user in their chosen language." },
          updatedLeadData: { type: Type.OBJECT, properties: leadDataProperties, description: "The updated lead data object based on the user's latest message. Only include keys for data that has been provided." },
          nextStep: { type: Type.STRING, description: "The next step in the conversation ('capture_data', 'confirmation', or 'complete')." },
        },
        required: ["responseText", "updatedLeadData", "nextStep"],
      };

      // Format history for the API
      const formattedHistory = conversationHistory
        .filter(msg => msg.role === Role.USER || msg.role === Role.BOT)
        .map((msg: Message) => ({
          role: msg.role === Role.USER ? 'user' : 'model',
          parts: [{ text: msg.text }],
        }));

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: formattedHistory,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.5,
        },
      });

      const jsonText = response.text.trim();
      const parsedResponse: LlmResponse = JSON.parse(jsonText);
      
      // Merge new data with existing data
      parsedResponse.updatedLeadData = { ...leadData, ...parsedResponse.updatedLeadData };
      
      return parsedResponse;

    } catch (error) {
      console.error("Error generating LLM response:", error);
      // Fallback response
      return {
        responseText: "I'm having a little trouble connecting. Please try again in a moment.",
        updatedLeadData: currentState.leadData,
        nextStep: currentState.currentStep,
      };
    } finally {
      isGenerating.current = false;
    }
  }, []);

  return { generateResponse };
};