import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChatWindow } from './components/ChatWindow';
import { KandinskyAvatar } from './components/KandinskyAvatar';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WelcomeModal } from './components/WelcomeModal';
import { useSpeech } from './hooks/useSpeech';
import { useWebcam } from './hooks/useWebcam';
import { resetChatSession, sendMessageToGemini } from './services/geminiService';
import { ChatMessage, Role } from './types';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'init',
    role: Role.MODEL,
    text: "Ciao! Sono Wassily Kandinsky. Sono qui per parlarti della mia arte e del mondo dell'astrattismo. Chiedimi pure quello che vuoi sapere!",
  },
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const { isListening, transcript, startListening, stopListening, speak, isSpeaking, cancelSpeaking } = useSpeech();
  const { isWebcamOn, toggleWebcam: originalToggleWebcam, webcamStream } = useWebcam();
  
  const transcriptRef = useRef(transcript);
  transcriptRef.current = transcript;

  const lastSpokenMessageIdRef = useRef<string | null>(null);
  const [userHasInteracted, setUserHasInteracted] = useState(false);

  // This single effect handles all text-to-speech logic.
  useEffect(() => {
    if (showWelcome || isSpeaking) {
      return;
    }

    // On first user interaction, speak the initial welcome message.
    if (userHasInteracted && lastSpokenMessageIdRef.current === null) {
      const firstMessage = messages[0];
      if (firstMessage && firstMessage.role === Role.MODEL) {
        speak(firstMessage.text);
        lastSpokenMessageIdRef.current = firstMessage.id;
        return; // We've handled this render, no need to check for the last message.
      }
    }

    // For all subsequent updates, speak the latest message if it's from the model and new.
    const lastMessage = messages[messages.length - 1];
    if (
      userHasInteracted &&
      lastMessage &&
      lastMessage.role === Role.MODEL &&
      lastMessage.id !== lastSpokenMessageIdRef.current
    ) {
      speak(lastMessage.text);
      lastSpokenMessageIdRef.current = lastMessage.id;
    }
  }, [messages, showWelcome, isSpeaking, speak, userHasInteracted]);
  
  const handleResetConversation = useCallback(() => {
    cancelSpeaking();
    resetChatSession();
    setMessages(INITIAL_MESSAGES);
    lastSpokenMessageIdRef.current = null;
    setUserHasInteracted(false);
  }, [cancelSpeaking]);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!userHasInteracted) setUserHasInteracted(true);
    if (!text.trim() || isLoading) return;

    const newUserMessage: ChatMessage = {
      id: Date.now().toString(),
      role: Role.USER,
      text,
    };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const responseText = await sendMessageToGemini(text);
      const newModelMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: responseText,
      };
      setMessages((prev) => [...prev, newModelMessage]);
    } catch (error) {
      console.error('Error sending message to Gemini:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: "Mi dispiace, c'è stato un errore. Riprova.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, userHasInteracted]);
  
  const handleToggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
       // Use a timeout to ensure the final transcript is processed before sending
      setTimeout(() => {
         if(transcriptRef.current.trim()){
            handleSendMessage(transcriptRef.current);
         }
      }, 200);
    } else {
      if (!userHasInteracted) setUserHasInteracted(true);
      startListening();
    }
  }, [isListening, startListening, stopListening, handleSendMessage, userHasInteracted]);
  
  const toggleWebcam = useCallback(() => {
    const isTurningOn = !isWebcamOn;

    if (isTurningOn) {
      // A new person is detected (by turning on the webcam).
      // Reset the entire conversation state.
      handleResetConversation();
      // Immediately after queuing the reset, queue the interaction flag.
      // React will batch these, resulting in a clean state that's ready to speak.
      setUserHasInteracted(true);
    }
    
    // This will either start or stop the webcam stream.
    originalToggleWebcam();
  }, [isWebcamOn, originalToggleWebcam, handleResetConversation]);
  
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Use 'm' key to toggle microphone if not in an input field
      if (event.key === 'm' && (event.target as HTMLElement).tagName !== 'INPUT') {
        event.preventDefault();
        handleToggleListening();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [handleToggleListening]);

  const handleStart = () => {
    setShowWelcome(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-stone-900 text-stone-100 font-sans">
      <Header />
      <main className="flex-grow flex flex-col md:flex-row p-4 gap-4 overflow-hidden">
        <KandinskyAvatar webcamStream={webcamStream} isWebcamOn={isWebcamOn} isModelSpeaking={isLoading || isSpeaking} />
        <ChatWindow
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          isListening={isListening}
          onToggleListening={handleToggleListening}
          transcript={transcript}
          isWebcamOn={isWebcamOn}
          onToggleWebcam={toggleWebcam}
        />
      </main>
      <Footer />
      {showWelcome && <WelcomeModal onClose={handleStart} />}
    </div>
  );
};

export default App;