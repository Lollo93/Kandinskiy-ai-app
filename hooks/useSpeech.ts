import { useState, useRef, useCallback, useEffect } from 'react';

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const populateVoiceList = useCallback(() => {
    const newVoices = speechSynthesis.getVoices();
    setVoices(newVoices);
  }, []);

  useEffect(() => {
    populateVoiceList();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = populateVoiceList;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'it-IT';

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setTranscript(finalTranscript + interimTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
    
    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        speechSynthesis.cancel();
    }
  }, [populateVoiceList]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    if (!text || speechSynthesis.speaking) return;
    
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    // Search for the best available Italian male voice.
    // The quality of voices depends heavily on the user's browser and OS.
    // This list prioritizes known high-quality, more fluid voices.
    const italianVoice =
        voices.find(v => v.lang === 'it-IT' && v.name.includes('Luca')) || // High-quality voice on Apple devices
        voices.find(v => v.lang === 'it-IT' && v.name.includes('Cosimo')) || // High-quality voice on MS Edge
        voices.find(v => v.lang === 'it-IT' && v.name === 'Google italiano') || // High-quality voice on Chrome
        voices.find(v => v.lang === 'it-IT' && v.name.toLowerCase().includes('male')) || // Generic fallback for male voices
        voices.find(v => v.lang === 'it-IT'); // Fallback to any Italian voice if no male one is found.

    if (italianVoice) {
      utterance.voice = italianVoice;
    }
    
    utterance.lang = 'it-IT';
    utterance.rate = 1; // A neutral rate is often the most natural.
    utterance.pitch = 0.9; // A slightly lower pitch for a deeper male voice.
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      console.error("Speech synthesis error", e);
      setIsSpeaking(false);
    };
    speechSynthesis.speak(utterance);
  }, [voices]);
  
  const cancelSpeaking = useCallback(() => {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return { isListening, transcript, startListening, stopListening, speak, isSpeaking, cancelSpeaking };
};