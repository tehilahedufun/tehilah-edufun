import React, { useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../services/speechService';

interface SpeakButtonProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'warm' | 'soft' | 'dark';
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  label = 'Listen',
  size = 'md',
  variant = 'warm',
  className = '',
}) => {
  const { prefs } = useApp();
  const [speaking, setSpeaking] = useState(false);

  if (!speechService.isSupported()) {
    return null;
  }

  const handleClick = () => {
    if (speaking) {
      speechService.stop();
      setSpeaking(false);
      return;
    }
    if (!prefs.readAloudEnabled) return;
    speechService.speak(text, {
      rate: prefs.speechRate,
      voiceURI: prefs.voiceURI || undefined,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const sizeClass =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs gap-1.5'
      : size === 'lg'
        ? 'px-5 py-3 text-base gap-2.5'
        : 'px-4 py-2 text-sm gap-2';

  const variantClass =
    variant === 'dark'
      ? 'bg-indigo-800 text-amber-200 hover:bg-indigo-700 border border-indigo-600'
      : variant === 'soft'
        ? 'bg-sky-50 text-sky-900 hover:bg-sky-100 border border-sky-200'
        : 'bg-amber-100 text-amber-950 hover:bg-amber-200 border border-amber-300';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!prefs.readAloudEnabled}
      className={`inline-flex items-center justify-center rounded-xl font-bold transition disabled:opacity-45 cursor-pointer ${sizeClass} ${variantClass} ${className}`}
      aria-label={speaking ? 'Stop reading aloud' : `Read aloud: ${label}`}
    >
      {speaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
      <span>{speaking ? 'Stop' : label}</span>
    </button>
  );
};
