import { useState, useEffect } from 'react';

export const useTypingEffect = (text: string, speed: number = 50, onCharacterTyped?: () => void): string => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    // Reset if text is empty (e.g., on a new submission)
    if (!text) {
        setDisplayedText('');
        return;
    }

    // Don't re-type if the text is already fully displayed
    if (displayedText === text) {
        return;
    }
    
    setDisplayedText(''); // Reset before typing new text
    let i = 0;
    const intervalId = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(i));
      onCharacterTyped?.();
      i++;
      if (i > text.length - 1) {
        clearInterval(intervalId);
      }
    }, speed);

    return () => clearInterval(intervalId);
  }, [text, speed, onCharacterTyped]);

  return displayedText;
};