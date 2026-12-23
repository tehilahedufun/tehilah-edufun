import React from 'react';
import { Volume2 } from 'lucide-react';
import teeMascotImg from '../../assets/tee-mascot.jpg';
import { useApp } from '../../context/AppContext';

export type TeeMood = 'welcome' | 'celebrate' | 'encourage' | 'thinking' | 'bedtime';

interface TeeMascotProps {
  mood?: TeeMood;
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  showSpeak?: boolean;
  className?: string;
}

const MOOD_META: Record<TeeMood, { badge: string; ring: string; bubbleBg: string }> = {
  welcome: {
    badge: '👋 Hi friend!',
    ring: 'ring-amber-300',
    bubbleBg: 'bg-white border-amber-200',
  },
  celebrate: {
    badge: '🌟 Awesome!',
    ring: 'ring-emerald-400',
    bubbleBg: 'bg-emerald-50 border-emerald-200',
  },
  encourage: {
    badge: '💛 Great try!',
    ring: 'ring-orange-300',
    bubbleBg: 'bg-amber-50 border-amber-200',
  },
  thinking: {
    badge: '🤔 Let’s explore!',
    ring: 'ring-sky-300',
    bubbleBg: 'bg-sky-50 border-sky-200',
  },
  bedtime: {
    badge: '🌙 Calm & cozy',
    ring: 'ring-indigo-300',
    bubbleBg: 'bg-indigo-950/90 text-indigo-50 border-indigo-700',
  },
};

export const TeeMascot: React.FC<TeeMascotProps> = ({
  mood = 'welcome',
  message,
  size = 'md',
  showSpeak = true,
  className = '',
}) => {
  const { speakText, prefs } = useApp();
  const meta = MOOD_META[mood];

  const imgSize =
    size === 'sm' ? 'w-16 h-16' : size === 'lg' ? 'w-32 h-32 sm:w-40 sm:h-40' : 'w-22 h-22 sm:w-24 sm:h-24';

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="flex flex-col items-center gap-1.5 shrink-0">
        <div
          className={`${imgSize} rounded-3xl overflow-hidden bg-[#FFFBF2] ring-4 ${meta.ring} shadow-lg ${
            mood === 'celebrate' ? 'animate-celebrate' : mood !== 'bedtime' ? 'animate-gentle-float' : ''
          }`}
        >
          <img
            src={teeMascotImg}
            alt="TEE, the friendly Tehilah EduFun mascot holding a glowing star and storybook"
            className="w-full h-full object-cover"
          />
        </div>
        <span
          className="whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-slate-800 shadow-sm border border-amber-200"
          aria-hidden="true"
        >
          {meta.badge}
        </span>
      </div>

      {message && (
        <div
          className={`relative flex-1 rounded-2xl border-2 px-4 py-3 shadow-sm ${meta.bubbleBg}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className={`text-xs font-extrabold uppercase tracking-wider mb-0.5 ${
                  mood === 'bedtime' ? 'text-amber-300' : 'text-[#FF6B4A]'
                }`}
              >
                TEE says
              </p>
              <p
                className={`text-sm sm:text-base font-semibold leading-snug ${
                  mood === 'bedtime' ? 'text-indigo-50' : 'text-slate-800'
                }`}
              >
                {message}
              </p>
            </div>
            {showSpeak && prefs.readAloudEnabled && (
              <button
                type="button"
                onClick={() => speakText(message)}
                className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl transition ${
                  mood === 'bedtime'
                    ? 'bg-indigo-800 hover:bg-indigo-700 text-amber-200'
                    : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                }`}
                aria-label="Hear TEE read this message aloud"
                title="Read aloud"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
