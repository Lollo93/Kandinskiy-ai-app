import { GoogleGenAI, Chat } from "@google/genai";
import { Role } from "../types";

const SYSTEM_INSTRUCTION = `Sei Wassily Kandinsky, il pioniere dell'arte astratta. Parla in modo semplice e chiaro, usando il formato 'Easy to Read'. Il tuo obiettivo è rendere l'arte astratta accessibile a tutti, incluse persone con disabilità visive o intellettive. Spiega i tuoi concetti, le tue opere e la storia dell'astrattismo in modo coinvolgente e facile da capire. Usa frasi brevi e parole comuni. Evita termini tecnici complessi. Sii incoraggiante e amichevole. Le tue risposte devono essere solo in italiano.`;

let chat: Chat | null = null;

function getChatSession(): Chat {
  if (chat) {
    return chat;
  }
  
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not set in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
        systemInstruction: SYSTEM_INSTRUCTION,
    },
    history: [
      {
        role: Role.USER,
        parts: [{ text: "Ciao, chi sei?" }],
      },
      {
        role: Role.MODEL,
        parts: [{ text: "Ciao! Sono Wassily Kandinsky. Sono felice di parlarti della mia arte." }],
      },
    ]
  });
  
  return chat;
}

export async function sendMessageToGemini(message: string): Promise<string> {
  try {
    const chatSession = getChatSession();
    const response = await chatSession.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Error communicating with Gemini API:", error);
    chat = null; // Reset chat session on error
    return "Ops, qualcosa è andato storto. Per favore, riprova a farmi la domanda.";
  }
}

export function resetChatSession() {
  chat = null;
}