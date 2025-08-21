
import type { LeadData } from './types';

export interface BusinessConfig {
  name: string;
  logoUrl: string;
  industry: string;
  leadCaptureQuestions: {
    key: keyof LeadData | string;
    promptKey: string;
    validation?: 'numeric' | 'phone';
  }[];
}

export const businessConfig: BusinessConfig = {
    name: "OmniTech Solutions",
    logoUrl: "https://picsum.photos/seed/omni/40/40",
    industry: "B2B Tech Services",
    leadCaptureQuestions: [
        { key: 'service', promptKey: 'question_service' },
        { key: 'companySize', promptKey: 'question_companySize', validation: 'numeric' },
        { key: 'timeline', promptKey: 'question_timeline' },
        { key: 'contact', promptKey: 'question_contact', validation: 'phone' },
    ]
};
