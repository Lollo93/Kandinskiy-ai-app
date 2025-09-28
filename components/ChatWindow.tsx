
import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage, Role } from '../types';
import { SendIcon, MicIcon, WebcamIcon, LoadingIcon } from '../constants';

interface ChatWindowProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  isListening: boolean;
  onToggleListening: () => void;
  transcript: string;
  isWebcamOn: boolean;
  onToggleWebcam: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  onSendMessage,
  isLoading,
  isListening,
  onToggleListening,
  transcript,
  isWebcamOn,
  onToggleWebcam,
}) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(transcript);
  }, [transcript]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  return (
    <div className="flex flex-col bg-stone-800 rounded-lg shadow-2xl w-full md:w-1/2 lg:w-2/3 h-full overflow-hidden border border-stone-700">
      <div className="flex-grow p-4 md:p-6 space-y-4 overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-end gap-3 max-w-xl ${
              msg.role === Role.USER ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            <div
              className={`rounded-xl px-4 py-3 shadow-md ${
                msg.role === Role.USER
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-stone-700 text-stone-200 rounded-bl-none'
              }`}
            >
              <p className={
                msg.role === Role.MODEL
                  ? "text-lg leading-loose" // Easy to Read styles for the model
                  : "text-base leading-relaxed" // Standard styles for the user
              }>
                {msg.text}
              </p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-end gap-3 max-w-xl mr-auto">
             <div className="bg-stone-700 text-stone-200 rounded-xl px-4 py-3 shadow-md rounded-bl-none flex items-center justify-center">
                <LoadingIcon className="animate-spin h-5 w-5 text-stone-400" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-stone-800 border-t border-stone-700">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleWebcam}
            className={`p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400 ${
              isWebcamOn ? 'bg-yellow-500 text-stone-900' : 'bg-stone-700 hover:bg-stone-600 text-stone-300'
            }`}
            aria-label={isWebcamOn ? 'Disattiva webcam' : 'Attiva webcam'}
          >
            <WebcamIcon className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={onToggleListening}
            className={`p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-400 ${
              isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-stone-700 hover:bg-stone-600 text-stone-300'
            }`}
            aria-label={isListening ? 'Interrompi registrazione' : 'Avvia registrazione vocale'}
          >
            <MicIcon className="h-6 w-6" />
          </button>
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder={isListening ? 'Sto ascoltando...' : 'Scrivi un messaggio...'}
            className="flex-grow bg-stone-700 border-stone-600 rounded-full py-2 px-4 text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
            disabled={isLoading}
          />
          <button
            type="submit"
            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-stone-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
            disabled={isLoading || !inputValue.trim()}
            aria-label="Invia messaggio"
          >
            <SendIcon className="h-6 w-6" />
          </button>
        </form>
      </div>
    </div>
  );
};
