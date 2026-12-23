import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Music, Pause, Play, RotateCcw, Sun } from 'lucide-react';
import musicLullabyImg from '../../assets/music-lullaby.jpg';
import { useApp } from '../../context/AppContext';
import { melodyPlayer } from '../../services/melodyPlayer';
import type { LearningItem } from '../../types/models';
import { SpeakButton } from '../common/SpeakButton';
import { TeeMascot } from '../common/TeeMascot';

export const MusicLullabiesView: React.FC = () => {
  const { publishedItems, stopSpeech } = useApp();
  const [bedtimeCalm, setBedtimeCalm] = useState(false);
  const [activeTrack, setActiveTrack] = useState<LearningItem | null>(null);
  const [playState, setPlayState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [progressPct, setProgressPct] = useState(0);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const tracks = useMemo(
    () => publishedItems.filter((item) => item.type === 'audio' && item.audioTrack),
    [publishedItems]
  );

  // Clean up audio on unmount (and NEVER autoplay!)
  useEffect(() => {
    return () => {
      melodyPlayer.stop();
      audioElRef.current?.pause();
    };
  }, []);

  const stopAll = () => {
    melodyPlayer.stop();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    setPlayState('idle');
    setProgressPct(0);
  };

  const handlePlay = (track: LearningItem) => {
    stopSpeech();
    if (activeTrack?.id === track.id && playState === 'paused') {
      if (track.audioUrl && audioElRef.current) {
        void audioElRef.current.play();
      } else {
        melodyPlayer.resume();
      }
      setPlayState('playing');
      return;
    }

    stopAll();
    setActiveTrack(track);
    setPlayState('playing');

    if (track.audioUrl) {
      const audio = new Audio(track.audioUrl);
      audioElRef.current = audio;
      audio.ontimeupdate = () => {
        if (audio.duration) setProgressPct(Math.round((audio.currentTime / audio.duration) * 100));
      };
      audio.onended = () => {
        setPlayState('idle');
        setProgressPct(100);
      };
      void audio.play();
      return;
    }

    if (track.audioTrack?.melody) {
      melodyPlayer.play(track.audioTrack.melody, {
        isBedtime: bedtimeCalm || track.audioTrack.isBedtime,
        onProgress: (index, total) => setProgressPct(Math.round(((index + 1) / total) * 100)),
        onComplete: () => {
          setPlayState('idle');
          setProgressPct(100);
        },
      });
    }
  };

  const handlePause = () => {
    if (activeTrack?.audioUrl && audioElRef.current) {
      audioElRef.current.pause();
    } else {
      melodyPlayer.pause();
    }
    setPlayState('paused');
  };

  const handleReplay = () => {
    if (!activeTrack) return;
    handlePlay(activeTrack);
  };

  return (
    <div
      className={`min-h-[82vh] transition-colors duration-300 ${
        bedtimeCalm ? 'bg-indigo-950 text-indigo-50' : 'bg-[#FFFBF2] text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-pop-in">
        {/* Illustrated Banner */}
        <section className="relative rounded-3xl overflow-hidden border-2 border-indigo-400/50 shadow-lg">
          <img
            src={musicLullabyImg}
            alt="Peaceful moonlit starry sky with golden musical notes over cozy rolling hills"
            className="w-full h-56 sm:h-72 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/90 via-indigo-950/35 to-transparent flex flex-col justify-end p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="text-white space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 text-indigo-950 text-xs font-extrabold">
                  <Music className="w-3.5 h-3.5" /> Original & Public-Domain Educational Audio
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-bold">Music & Lullabies</h1>
                <p className="text-indigo-100 text-sm sm:text-base font-medium max-w-xl">
                  Nursery rhymes, ABC & counting songs, phonics chants, and calming bedtime lullabies. Tap Play whenever you’re ready!
                </p>
              </div>

              <button
                type="button"
                onClick={() => setBedtimeCalm((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold cursor-pointer transition shrink-0 ${
                  bedtimeCalm
                    ? 'bg-amber-300 text-indigo-950'
                    : 'bg-indigo-900/90 text-amber-200 border border-indigo-500'
                }`}
              >
                {bedtimeCalm ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {bedtimeCalm ? 'Daytime Bright Mode' : 'Bedtime Calm Mode'}
              </button>
            </div>
          </div>
        </section>

        {/* Now Playing Deck */}
        {activeTrack && activeTrack.audioTrack && (
          <section
            className={`rounded-3xl border-2 p-6 space-y-5 ${
              bedtimeCalm
                ? 'bg-indigo-900/80 border-indigo-700 text-indigo-50'
                : 'bg-white border-amber-300 shadow-md text-slate-900'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-800 text-amber-200 flex items-center justify-center text-4xl shadow">
                  {activeTrack.emoji}
                </div>
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-500">
                    {activeTrack.audioTrack.category}
                  </span>
                  <h2 className="font-display text-2xl font-bold">{activeTrack.title}</h2>
                  <p className={`text-xs font-semibold ${bedtimeCalm ? 'text-indigo-200' : 'text-slate-500'}`}>
                    {activeTrack.rightsNote}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {playState === 'playing' ? (
                  <button
                    type="button"
                    onClick={handlePause}
                    className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-amber-400 text-indigo-950 px-5 py-3 font-extrabold cursor-pointer"
                  >
                    <Pause className="w-5 h-5 fill-current" /> Pause
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePlay(activeTrack)}
                    className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-[#FF6B4A] text-white px-5 py-3 font-extrabold cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" /> {playState === 'paused' ? 'Resume' : 'Play'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReplay}
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 font-bold text-sm cursor-pointer border-2 ${
                    bedtimeCalm
                      ? 'bg-indigo-800 border-indigo-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" /> Replay
                </button>
                <SpeakButton
                  text={activeTrack.audioTrack.lyrics.join('. ')}
                  label="Read Lyrics"
                  variant={bedtimeCalm ? 'dark' : 'soft'}
                />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-3 rounded-full bg-indigo-200/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-[#FF6B4A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Sing-Along Lyrics / Transcript */}
            <div
              className={`rounded-2xl p-5 space-y-1.5 ${
                bedtimeCalm ? 'bg-indigo-950/70 border border-indigo-800' : 'bg-[#FFFBF2] border border-amber-200'
              }`}
            >
              <p className="text-xs font-extrabold uppercase text-amber-500 mb-2">Sing-Along Lyrics & Captions</p>
              {activeTrack.audioTrack.lyrics.map((line, i) => (
                <p key={i} className="font-display text-lg font-medium leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Track List */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tracks.map((track) => {
            const isCurrent = activeTrack?.id === track.id;
            return (
              <div
                key={track.id}
                className={`rounded-3xl border-2 p-5 flex flex-col justify-between gap-4 transition ${
                  bedtimeCalm
                    ? isCurrent
                      ? 'bg-indigo-900 border-amber-400'
                      : 'bg-indigo-900/60 border-indigo-800 hover:border-indigo-500'
                    : isCurrent
                      ? 'bg-amber-50 border-[#FF6B4A] shadow-md'
                      : 'card-storybook'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl">{track.emoji}</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                        track.audioTrack?.isBedtime
                          ? 'bg-indigo-800 text-amber-200'
                          : 'bg-amber-100 text-amber-950'
                      }`}
                    >
                      {track.audioTrack?.category}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold">{track.title}</h2>
                  <p className={`text-xs font-medium ${bedtimeCalm ? 'text-indigo-200' : 'text-slate-600'}`}>
                    {track.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => (isCurrent && playState === 'playing' ? handlePause() : handlePlay(track))}
                  className={`btn-playful w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3 font-extrabold text-sm cursor-pointer ${
                    isCurrent && playState === 'playing'
                      ? 'bg-amber-400 text-indigo-950'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {isCurrent && playState === 'playing' ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" /> Pause Melody
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" /> Play Song
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <TeeMascot
          mood={bedtimeCalm ? 'bedtime' : 'welcome'}
          size="sm"
          message={
            bedtimeCalm
              ? 'Shhh... enjoy the gentle lullabies and get ready for peaceful dreams.'
              : 'Sing along with our joyful songs! Parents and teachers can also upload custom audio songs in Teacher Studio.'
          }
        />
      </div>
    </div>
  );
};
