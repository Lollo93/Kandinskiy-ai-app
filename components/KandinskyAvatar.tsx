import React, { useEffect, useRef } from 'react';

interface KandinskyAvatarProps {
  webcamStream: MediaStream | null;
  isWebcamOn: boolean;
  isModelSpeaking: boolean;
}

export const KandinskyAvatar: React.FC<KandinskyAvatarProps> = ({ webcamStream, isWebcamOn, isModelSpeaking }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && webcamStream) {
      videoRef.current.srcObject = webcamStream;
    }
  }, [webcamStream]);

  return (
    <div className="flex flex-col items-center justify-center bg-stone-800 rounded-lg shadow-2xl w-full md:w-1/2 lg:w-1/3 p-6 border border-stone-700 relative overflow-hidden h-[300px] md:h-auto">
      <div className={`absolute inset-0 transition-opacity duration-500 ${isWebcamOn ? 'opacity-100' : 'opacity-0'}`}>
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100"></video>
        <div className="absolute inset-0 bg-black/30"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className={`relative mb-4`}>
            <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Vassily_Kandinsky%2C_1913_-_catalogue_de_l%27exposition_-_Der_Sturm.jpg/800px-Vassily_Kandinsky%2C_1913_-_catalogue_de_l%27exposition_-_Der_Sturm.jpg" 
                alt="Avatar di Wassily Kandinsky" 
                className={`w-40 h-40 rounded-full object-cover border-4 border-yellow-400 shadow-lg ${isModelSpeaking ? 'animate-speak' : ''}`}
            />
            {isModelSpeaking && (
                 <div className="absolute inset-0 rounded-full border-4 border-blue-500 animate-pulse"></div>
            )}
        </div>
        <h2 className="text-2xl font-bold text-yellow-400 tracking-wide">Wassily Kandinsky</h2>
        <p className="text-stone-300 mt-1">Pioniere dell'Arte Astratta</p>
      </div>

      {!isWebcamOn && (
        <div className="absolute inset-0 flex items-center justify-center bg-stone-800/80 backdrop-blur-sm z-20">
            <p className="text-stone-400 text-center">Attiva la webcam per un'esperienza<br/>più coinvolgente!</p>
        </div>
      )}
      <style>{`
        @keyframes speak-animation {
            0%, 100% {
                transform: scale(1);
            }
            50% {
                transform: scale(1.03);
            }
        }
        .animate-speak {
            animation: speak-animation 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};