
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="p-4 bg-stone-900/80 backdrop-blur-sm border-b border-stone-700 sticky top-0 z-50">
      <h1 className="text-xl md:text-2xl font-bold text-center text-stone-100 tracking-wider">
        Kandinsky <span className="text-yellow-400">AI</span> Experience
      </h1>
    </header>
  );
};
