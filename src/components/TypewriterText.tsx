import React, { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

interface TypewriterTextProps {
  text: string;
  className?: string;
  speed?: number;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  className = '',
  speed = 100,
}) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const { theme } = useTheme();

  useEffect(() => {
    if (theme === 'hacker') {
      // Reset and start typewriter effect
      setDisplayText('');
      setCurrentIndex(0);
    } else {
      // Show full text immediately for non-hacker themes
      setDisplayText(text);
      setCurrentIndex(text.length);
    }
  }, [text, theme]);

  useEffect(() => {
    if (theme === 'hacker' && currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayText(text.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, speed);

      return () => clearTimeout(timer);
    }
  }, [currentIndex, text, theme, speed]);

  if (theme === 'hacker') {
    return (
      <span className={`typewriter ${className}`}>
        {displayText}
      </span>
    );
  }

  return <span className={className}>{text}</span>;
};