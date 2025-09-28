
import React from 'react';

interface WelcomeModalProps {
  onClose: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-stone-800 border border-yellow-400 rounded-lg shadow-2xl p-8 text-center animate-fade-in-down max-w-sm">
        <h2 className="text-3xl font-bold text-yellow-400">Ciao!</h2>
        <p className="text-lg text-stone-200 mt-2 mb-6">Benvenuto nell'esperienza artistica di Kandinsky.</p>
        <button
          onClick={onClose}
          className="bg-yellow-400 text-stone-900 font-bold py-2 px-6 rounded-full hover:bg-yellow-500 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-300"
        >
          Inizia
        </button>
      </div>
      <style>{`
        @keyframes fade-in-down {
            0% {
                opacity: 0;
                transform: translateY(-20px);
            }
            100% {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .animate-fade-in-down {
            animation: fade-in-down 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
