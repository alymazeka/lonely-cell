import React, { useState, useCallback } from 'react';
import { QuillIcon } from './icons/QuillIcon';

interface SplashScreenProps {
  onEnter: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onEnter }) => {
  const [isUnfurling, setIsUnfurling] = useState(false);

  const handleEnter = useCallback(() => {
    if (isUnfurling) return;

    setIsUnfurling(true);
    const scrollOverlay = document.getElementById('scroll-overlay');
    
    if (!scrollOverlay) {
        onEnter();
        return;
    }
    
    const onTransitionEnd = (event: TransitionEvent) => {
        // The transition is on the pseudo-elements, so the event fires on the main element.
        // We only want to fire this once.
        onEnter();
        if (scrollOverlay) {
          scrollOverlay.style.display = 'none';
        }
        scrollOverlay.removeEventListener('transitionend', onTransitionEnd);
    };

    scrollOverlay.addEventListener('transitionend', onTransitionEnd);

    // Add a fallback timeout just in case the transitionend event doesn't fire
    // for some reason (e.g., if the browser tab is not active).
    setTimeout(() => {
        onEnter();
        if (scrollOverlay) {
            scrollOverlay.style.display = 'none';
        }
        scrollOverlay.removeEventListener('transitionend', onTransitionEnd);
    }, 4100); // A little longer than the 4s animation

    scrollOverlay.classList.add('unfurled');

  }, [onEnter, isUnfurling]);

  return (
    <>
      <div 
          className="fixed inset-0 z-[101] flex flex-col items-center justify-center"
      >
        <div className={`text-center p-4 transition-opacity duration-1000 ${isUnfurling ? 'opacity-0' : 'opacity-100'}`}>
          <QuillIcon className="w-20 h-20 md:w-24 md:h-24 themed-accent-text mx-auto mb-6 transform -rotate-12" />
          <h1 className="text-4xl md:text-5xl font-bold magic-title mb-4" style={{ fontFamily: "'Cinzel Decorative', cursive" }}>
            سجين الوحدة
          </h1>
          <p className="themed-text-secondary text-lg md:text-xl mb-12">
            حيث الكلمات تنسج عوالم من الخيال
          </p>
          <button 
            onClick={handleEnter}
            disabled={isUnfurling}
            className="themed-accent-bg font-bold py-4 px-12 rounded-lg text-xl md:text-2xl transition-all duration-300 transform hover:scale-110 active:scale-105 themed-shadow-xl border-2 themed-border disabled:opacity-75 disabled:cursor-wait"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {isUnfurling ? 'جاري الفتح...' : 'افتح المخطوطة'}
          </button>
        </div>
      </div>
    </>
  );
};
