import { useState, useRef, useCallback, useEffect } from 'react';
import type { Language } from '../types';

// Add type definitions for the Web Speech API to fix TypeScript errors.
// This is necessary because these types are not always included in standard TS DOM libs.
interface SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: any) => void) | null;
  onresult: ((event: any) => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition; };
    webkitSpeechRecognition: { new (): SpeechRecognition; };
  }
}

interface UseVoiceProps {
  onSpeechResult: (transcript: string) => void;
  language: Language | null;
}

// Check for browser support
const SpeechRecognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognitionApi;

export const useVoice = ({ onSpeechResult, language }: UseVoiceProps) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (!isSpeechRecognitionSupported) {
      console.warn('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognitionApi();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onSpeechResult(transcript);
    };
    
    recognitionRef.current = recognition;
  }, [onSpeechResult]);

  useEffect(() => {
    if (recognitionRef.current) {
        // Map app language to BCP 47 language tags
        const langTag = language === 'zu' ? 'zu-ZA' : 'en-ZA';
        recognitionRef.current.lang = langTag;
    }
  }, [language]);


  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Error starting recognition:", e);
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
       try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error("Error stopping recognition:", e);
      }
    }
  }, [isListening]);
  
  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) {
        console.warn('Speech synthesis is not supported in this browser.');
        return;
    }
    // Cancel any ongoing speech before starting a new one
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const langTag = language === 'zu' ? 'zu-ZA' : 'en-ZA';
    utterance.lang = langTag;
    
    // Attempt to find a suitable voice
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = voices.find(v => v.lang === langTag);
    if(!selectedVoice) {
      // Fallback to a generic English voice if the specific one is not found
      selectedVoice = voices.find(v => v.lang.startsWith('en-'));
    }

    if (selectedVoice) {
        utterance.voice = selectedVoice;
    } else {
        console.warn(`No voice found for language: ${langTag}`);
    }

    window.speechSynthesis.speak(utterance);
  }, [language]);

  return { isListening, startListening, stopListening, isSpeechRecognitionSupported, speak };
};
