import React, { useEffect, useRef, useState } from 'react';
import { Car, Eraser, Palette, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import teeMascotImg from '../../assets/tee-mascot.jpg';
import type { AgeBand } from '../../types/models';
import { TeeMascot } from '../common/TeeMascot';

interface PlaytimeRewardArenaProps {
  ageBand: AgeBand;
  onFinishPlaytime: () => void;
}

/**
 * Unlocked right after passing a post-lesson test assessment!
 * - Ages 3–5 (Little Explorers): Creative Scribble/Drawing/Colouring Pad + Picture Guessing Game
 * - Ages 6–8 (Bright Sparks): Star Speedway Car Racing + TEE Dress-Up Studio
 * - Ages 9–10 (Young Achievers): Playable Mini Chess vs Friendly Bot + Scrabble-Style Word Tiles
 */
export const PlaytimeRewardArena: React.FC<PlaytimeRewardArenaProps> = ({
  ageBand,
  onFinishPlaytime,
}) => {
  const [selectedGame, setSelectedGame] = useState<'primary' | 'secondary'>('primary');

  const gameTabs =
    ageBand === '3-5'
      ? { primary: '🎨 Draw & Colour Studio', secondary: '🐾 Picture Guessing Game' }
      : ageBand === '6-8'
        ? { primary: '🏎️ Star Speedway Racing', secondary: '👗 TEE Dress-Up Studio' }
        : { primary: '♟️ Mini Chess Match', secondary: '🔤 Word Tiles (Scrabble-Style)' };

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="rounded-3xl bg-gradient-to-r from-amber-100 via-orange-50 to-teal-50 border-2 border-amber-300 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <TeeMascot
            mood="celebrate"
            size="sm"
            message="You finished your lesson and test! Pick your reward playtime game below and have fun!"
          />
          <button
            type="button"
            onClick={onFinishPlaytime}
            className="btn-playful rounded-2xl bg-slate-900 text-white px-5 py-2.5 text-sm font-bold cursor-pointer shrink-0"
          >
            Back to Lessons
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedGame('primary')}
            className={`px-4 py-2.5 rounded-2xl text-sm font-extrabold transition cursor-pointer ${
              selectedGame === 'primary'
                ? 'bg-[#FF6B4A] text-white shadow'
                : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50'
            }`}
          >
            {gameTabs.primary}
          </button>
          <button
            type="button"
            onClick={() => setSelectedGame('secondary')}
            className={`px-4 py-2.5 rounded-2xl text-sm font-extrabold transition cursor-pointer ${
              selectedGame === 'secondary'
                ? 'bg-teal-600 text-white shadow'
                : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50'
            }`}
          >
            {gameTabs.secondary}
          </button>
        </div>
      </div>

      {ageBand === '3-5' && selectedGame === 'primary' && <LittleExplorerDrawingPad />}
      {ageBand === '3-5' && selectedGame === 'secondary' && <PictureGuessingGame />}

      {ageBand === '6-8' && selectedGame === 'primary' && <StarSpeedwayRacer />}
      {ageBand === '6-8' && selectedGame === 'secondary' && <TeeDressUpStudio />}

      {ageBand === '9-10' && selectedGame === 'primary' && <MiniChessArena />}
      {ageBand === '9-10' && selectedGame === 'secondary' && <WordTileScrabble />}
    </div>
  );
};

/* ============================================================================
 * 1. LITTLE EXPLORERS (3–5): DRAWING, SCRIBBLING & COLOURING PAD
 * ========================================================================== */
const CRAYON_COLORS = ['#FF6B4A', '#FFB703', '#10B981', '#0284C7', '#8B5CF6', '#EC4899', '#1E293B'];
const TEMPLATES = [
  { id: 'blank', label: 'Free Scribble ✨' },
  { id: 'butterfly', label: 'Colour a Butterfly 🦋' },
  { id: 'house', label: 'Colour a Sunny House 🏠' },
  { id: 'star', label: 'Colour a Giant Star ⭐' },
] as const;

const LittleExplorerDrawingPad: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState('#FF6B4A');
  const [brushSize, setBrushSize] = useState(12);
  const [template, setTemplate] = useState<(typeof TEMPLATES)[number]['id']>('butterfly');
  const [stamp, setStamp] = useState<string | null>(null);

  const drawTemplate = (tpl: (typeof TEMPLATES)[number]['id']) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.setLineDash([]);

    if (tpl === 'butterfly') {
      ctx.beginPath();
      ctx.ellipse(220, 145, 85, 65, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(380, 145, 85, 65, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(235, 235, 65, 50, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(365, 235, 65, 50, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(300, 190, 22, 85, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tpl === 'house') {
      ctx.strokeRect(180, 150, 240, 160);
      ctx.beginPath();
      ctx.moveTo(150, 150);
      ctx.lineTo(300, 55);
      ctx.lineTo(450, 150);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(270, 225, 60, 85);
      ctx.strokeRect(205, 180, 48, 42);
      ctx.strokeRect(347, 180, 48, 42);
    } else if (tpl === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? 120 : 52;
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const x = 300 + radius * Math.cos(angle);
        const y = 185 + radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  };

  useEffect(() => {
    drawTemplate(template);
  }, [template]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPos(e);

    if (stamp) {
      ctx.font = '38px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stamp, x, y);
      return;
    }

    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || stamp) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Palette className="w-6 h-6 text-[#FF6B4A]" />
          <h3 className="font-display text-2xl font-bold">Creative Scribble & Colouring Pad</h3>
        </div>
        <button
          type="button"
          onClick={() => drawTemplate(template)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 text-rose-700 font-bold text-sm hover:bg-rose-100 cursor-pointer"
        >
          <Eraser className="w-4 h-4" />
          Clear Canvas
        </button>
      </div>

      {/* Templates */}
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTemplate(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border-2 ${
              template === t.id
                ? 'bg-amber-100 border-amber-400 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Colors & Stamps */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          {CRAYON_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setStamp(null);
                setColor(c);
              }}
              className={`w-9 h-9 rounded-full border-4 cursor-pointer transition ${
                !stamp && color === c ? 'border-slate-900 scale-110' : 'border-white shadow'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Choose colour ${c}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3">
          {[6, 14, 24].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                setStamp(null);
                setBrushSize(sz);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                !stamp && brushSize === sz ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {sz === 6 ? 'Thin' : sz === 14 ? 'Medium' : 'Chunky'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3">
          {['⭐', '🌈', '🦋', '🌸', '❤️'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStamp(stamp === s ? null : s)}
              className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center cursor-pointer border-2 ${
                stamp === s ? 'bg-amber-100 border-amber-400' : 'bg-slate-50 border-slate-200'
              }`}
              title={`Stamp ${s}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border-4 border-amber-200 overflow-hidden bg-white touch-none">
        <canvas
          ref={canvasRef}
          width={600}
          height={350}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="w-full h-[280px] sm:h-[340px] cursor-crosshair block"
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * 1B. LITTLE EXPLORERS (3–5): PICTURE GUESSING GAME
 * ========================================================================== */
const GUESS_CLUES = [
  { clue: 'I have a very long neck and love munching high tree leaves!', answer: 'Giraffe', emoji: '🦒', options: ['🦒 Giraffe', '🐸 Frog', '🐟 Fish'] },
  { clue: 'I shine brightly in the daytime sky and keep you warm!', answer: 'Sun', emoji: '☀️', options: ['🌙 Moon', '☀️ Sun', '☔ Umbrella'] },
  { clue: 'I have four wheels and take children safely to school!', answer: 'School Bus', emoji: '🚌', options: ['🍎 Apple', '🚌 School Bus', '🐶 Puppy'] },
  { clue: 'I say "Mooo!" and give creamy milk!', answer: 'Cow', emoji: '🐄', options: ['🐄 Cow', '🐱 Cat', '🦁 Lion'] },
];

const PictureGuessingGame: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const item = GUESS_CLUES[idx];

  const handleGuess = (opt: string) => {
    if (opt.includes(item.answer)) {
      setFeedback(`🎉 Yay! It is the ${item.emoji} ${item.answer}!`);
      setTimeout(() => {
        setFeedback(null);
        setIdx((i) => (i + 1) % GUESS_CLUES.length);
      }, 1100);
    } else {
      setFeedback('💛 Nice try! Listen to the clue and try another picture!');
    }
  };

  return (
    <div className="card-storybook rounded-3xl p-6 text-center space-y-5">
      <h3 className="font-display text-2xl font-bold">🐾 Who Am I? Guessing Game</h3>
      <p className="text-lg sm:text-xl font-bold text-slate-800 bg-amber-50 border-2 border-amber-200 rounded-2xl p-5">
        “{item.clue}”
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {item.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleGuess(opt)}
            className="btn-playful rounded-2xl bg-white border-2 border-teal-200 hover:border-teal-400 p-5 text-2xl font-display font-bold cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
      {feedback && <p className="text-lg font-extrabold text-teal-700">{feedback}</p>}
    </div>
  );
};

/* ============================================================================
 * 2A. BRIGHT SPARKS (6–8): STAR SPEEDWAY CAR RACING GAME
 * ========================================================================== */
interface RoadObstacle {
  id: number;
  lane: number;
  y: number;
  kind: 'star' | 'cone';
}

const StarSpeedwayRacer: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [lane, setLane] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [obstacles, setObstacles] = useState<RoadObstacle[]>([]);
  const laneRef = useRef(1);
  laneRef.current = lane;

  const startRace = () => {
    setScore(0);
    setTimeLeft(25);
    setLane(1);
    setObstacles([]);
    setRunning(true);
  };

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setLane((l) => Math.max(0, l - 1));
      if (e.key === 'ArrowRight') setLane((l) => Math.min(2, l + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    let nextId = 1;
    const tick = window.setInterval(() => {
      setObstacles((prev) => {
        const moved: RoadObstacle[] = [];
        prev.forEach((o) => {
          const ny = o.y + 11;
          if (ny >= 76 && ny <= 94 && o.lane === laneRef.current) {
            if (o.kind === 'star') setScore((s) => s + 10);
            else setScore((s) => Math.max(0, s - 5));
            return;
          }
          if (ny < 105) moved.push({ ...o, y: ny });
        });

        if (Math.random() < 0.45) {
          moved.push({
            id: nextId++,
            lane: Math.floor(Math.random() * 3),
            y: -5,
            kind: Math.random() < 0.65 ? 'star' : 'cone',
          });
        }
        return moved;
      });
    }, 170);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(tick);
    };
  }, [running]);

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Car className="w-6 h-6 text-[#FF6B4A]" />
          <h3 className="font-display text-2xl font-bold">Star Speedway Car Racing</h3>
        </div>
        <div className="flex items-center gap-3 text-sm font-extrabold">
          <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-full">⭐ Score: {score}</span>
          <span className="bg-sky-100 text-sky-900 px-3 py-1 rounded-full">⏱️ {timeLeft}s</span>
        </div>
      </div>

      {/* Road Track */}
      <div className="relative h-72 rounded-3xl bg-slate-800 border-4 border-amber-400 overflow-hidden max-w-md mx-auto">
        {/* Lane dividers */}
        <div className="absolute inset-y-0 left-1/3 w-1 border-r-2 border-dashed border-amber-300/60" />
        <div className="absolute inset-y-0 left-2/3 w-1 border-r-2 border-dashed border-amber-300/60" />

        {obstacles.map((o) => (
          <div
            key={o.id}
            className="absolute text-3xl -translate-x-1/2 transition-all duration-150"
            style={{ left: `${o.lane * 33.33 + 16.66}%`, top: `${o.y}%` }}
          >
            {o.kind === 'star' ? '⭐' : '🚧'}
          </div>
        ))}

        {/* Player Race Car */}
        <div
          className="absolute bottom-3 text-4xl -translate-x-1/2 transition-all duration-150"
          style={{ left: `${lane * 33.33 + 16.66}%` }}
          aria-label="Your race car"
        >
          🏎️
        </div>

        {!running && (
          <div className="absolute inset-0 bg-slate-900/75 flex flex-col items-center justify-center p-4 text-center text-white space-y-3">
            <Trophy className="w-10 h-10 text-amber-300" />
            <p className="font-display text-xl font-bold">
              {timeLeft === 0 ? `Finish Line! Final Score: ${score} pts!` : 'Collect ⭐ Stars & Dodge 🚧 Cones!'}
            </p>
            <button
              type="button"
              onClick={startRace}
              className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 font-extrabold cursor-pointer"
            >
              {timeLeft === 0 ? 'Race Again!' : 'Start Race!'}
            </button>
          </div>
        )}
      </div>

      {/* Big Touch Steering Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setLane((l) => Math.max(0, l - 1))}
          className="btn-playful rounded-2xl bg-teal-600 text-white px-8 py-3.5 text-lg font-extrabold cursor-pointer"
        >
          ⬅️ Steer Left
        </button>
        <button
          type="button"
          onClick={() => setLane((l) => Math.min(2, l + 1))}
          className="btn-playful rounded-2xl bg-teal-600 text-white px-8 py-3.5 text-lg font-extrabold cursor-pointer"
        >
          Steer Right ➡️
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2B. BRIGHT SPARKS (6–8): TEE DRESS-UP STUDIO
 * ========================================================================== */
const HATS = ['None', '👑 Royal Crown', '🎓 Scholar Cap', '🤠 Safari Hat', '🎀 Colourful Bow'];
const ACCESSORIES = ['⭐ Golden Star', '🎸 Mini Guitar', '🔭 Telescope', '🎨 Paint Palette'];
const BACKGROUNDS = [
  { name: 'Sunny Savanna', cls: 'from-amber-200 to-orange-100' },
  { name: 'Starry Space', cls: 'from-indigo-900 to-sky-800 text-white' },
  { name: 'Rainbow Garden', cls: 'from-emerald-200 to-teal-100' },
  { name: 'Beach Breeze', cls: 'from-sky-200 to-amber-100' },
];

const TeeDressUpStudio: React.FC = () => {
  const [hat, setHat] = useState(HATS[1]);
  const [accessory, setAccessory] = useState(ACCESSORIES[0]);
  const [bgIdx, setBgIdx] = useState(0);

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-6 grid md:grid-cols-2 gap-6 items-center">
      <div
        className={`rounded-3xl bg-gradient-to-br ${BACKGROUNDS[bgIdx].cls} p-8 flex flex-col items-center justify-center relative min-h-[280px] border-2 border-amber-200`}
      >
        {hat !== 'None' && (
          <div className="text-4xl mb-1 animate-gentle-float" aria-label={`Selected hat ${hat}`}>
            {hat.split(' ')[0]}
          </div>
        )}
        <div className="w-36 h-36 rounded-3xl overflow-hidden ring-4 ring-white shadow-xl">
          <img src={teeMascotImg} alt="TEE ready for dress-up" className="w-full h-full object-cover" />
        </div>
        <div className="mt-3 inline-flex items-center gap-2 bg-white/95 text-slate-900 px-4 py-1.5 rounded-full text-sm font-extrabold shadow">
          <Sparkles className="w-4 h-4 text-amber-500" />
          TEE’s Gear: {accessory}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-display text-2xl font-bold">👗 Style TEE’s Adventure Outfit!</h3>
        <div>
          <p className="text-xs font-extrabold uppercase text-slate-500 mb-2">Choose Hat / Crown</p>
          <div className="flex flex-wrap gap-2">
            {HATS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHat(h)}
                className={`px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer border-2 ${
                  hat === h ? 'bg-[#FF6B4A] text-white border-[#FF6B4A]' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase text-slate-500 mb-2">Choose Adventure Gear</p>
          <div className="flex flex-wrap gap-2">
            {ACCESSORIES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAccessory(a)}
                className={`px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer border-2 ${
                  accessory === a ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase text-slate-500 mb-2">Choose World Background</p>
          <div className="flex flex-wrap gap-2">
            {BACKGROUNDS.map((b, i) => (
              <button
                key={b.name}
                type="button"
                onClick={() => setBgIdx(i)}
                className={`px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer border-2 ${
                  bgIdx === i ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3A. YOUNG ACHIEVERS (9–10): PLAYABLE 6×6 MINI CHESS VS TEE-BOT
 * ========================================================================== */
type PieceColor = 'w' | 'b';
type PieceType = 'K' | 'Q' | 'R' | 'N' | 'P';
interface ChessPiece {
  color: PieceColor;
  type: PieceType;
}

const PIECE_UNICODE: Record<PieceColor, Record<PieceType, string>> = {
  w: { K: '♔', Q: '♕', R: '♖', N: '♘', P: '♙' },
  b: { K: '♚', Q: '♛', R: '♜', N: '♞', P: '♟' },
};

function createInitialMiniBoard(): (ChessPiece | null)[][] {
  const b: (ChessPiece | null)[][] = Array.from({ length: 6 }, () => Array(6).fill(null));
  const backRow: PieceType[] = ['R', 'N', 'Q', 'K', 'N', 'R'];
  for (let c = 0; c < 6; c++) {
    b[0][c] = { color: 'b', type: backRow[c] };
    b[1][c] = { color: 'b', type: 'P' };
    b[4][c] = { color: 'w', type: 'P' };
    b[5][c] = { color: 'w', type: backRow[c] };
  }
  return b;
}

function getLegalMoves(board: (ChessPiece | null)[][], r: number, c: number): [number, number][] {
  const p = board[r][c];
  if (!p) return [];
  const moves: [number, number][] = [];
  const inBounds = (nr: number, nc: number) => nr >= 0 && nr < 6 && nc >= 0 && nc < 6;

  if (p.type === 'P') {
    const dir = p.color === 'w' ? -1 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) moves.push([r + dir, c]);
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc] && board[nr][nc]!.color !== p.color) {
        moves.push([nr, nc]);
      }
    }
  } else if (p.type === 'N') {
    const deltas = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (const [dr, dc] of deltas) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc]?.color !== p.color) moves.push([nr, nc]);
    }
  } else if (p.type === 'K') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && board[nr][nc]?.color !== p.color) moves.push([nr, nc]);
      }
    }
  } else {
    const dirs =
      p.type === 'R'
        ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
        : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        if (!board[nr][nc]) {
          moves.push([nr, nc]);
        } else {
          if (board[nr][nc]!.color !== p.color) moves.push([nr, nc]);
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }
  return moves;
}

const MiniChessArena: React.FC = () => {
  const [board, setBoard] = useState<(ChessPiece | null)[][]>(() => createInitialMiniBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState('Your turn (White ♔) — tap a piece to see legal moves!');
  const [gameOver, setGameOver] = useState(false);

  const legalMoves = selected ? getLegalMoves(board, selected[0], selected[1]) : [];

  const resetGame = () => {
    setBoard(createInitialMiniBoard());
    setSelected(null);
    setGameOver(false);
    setStatus('Your turn (White ♔) — capture TEE-Bot’s King to win!');
  };

  const handleCellClick = (r: number, c: number) => {
    if (gameOver) return;
    const isLegalTarget = legalMoves.some(([mr, mc]) => mr === r && mc === c);

    if (selected && isLegalTarget) {
      const next = board.map((row) => [...row]);
      const moving = next[selected[0]][selected[1]]!;
      const captured = next[r][c];
      next[r][c] = moving.type === 'P' && r === 0 ? { color: 'w', type: 'Q' } : moving;
      next[selected[0]][selected[1]] = null;
      setSelected(null);

      if (captured?.type === 'K') {
        setBoard(next);
        setGameOver(true);
        setStatus('🏆 Checkmate! Brilliant strategy — you defeated TEE-Bot!');
        return;
      }

      // Friendly Bot responds
      const botMoves: { from: [number, number]; to: [number, number]; value: number }[] = [];
      for (let br = 0; br < 6; br++) {
        for (let bc = 0; bc < 6; bc++) {
          if (next[br][bc]?.color === 'b') {
            for (const [tr, tc] of getLegalMoves(next, br, bc)) {
              const target = next[tr][tc];
              const value = target ? (target.type === 'K' ? 100 : target.type === 'Q' ? 9 : 3) : Math.random();
              botMoves.push({ from: [br, bc], to: [tr, tc], value });
            }
          }
        }
      }

      if (botMoves.length === 0) {
        setBoard(next);
        setGameOver(true);
        setStatus('🎉 TEE-Bot has no moves left — you win!');
        return;
      }

      botMoves.sort((a, b) => b.value - a.value);
      const chosen = botMoves[0];
      const botCaptured = next[chosen.to[0]][chosen.to[1]];
      const botPiece = next[chosen.from[0]][chosen.from[1]]!;
      next[chosen.to[0]][chosen.to[1]] = botPiece.type === 'P' && chosen.to[0] === 5 ? { color: 'b', type: 'Q' } : botPiece;
      next[chosen.from[0]][chosen.from[1]] = null;
      setBoard(next);

      if (botCaptured?.type === 'K') {
        setGameOver(true);
        setStatus('💛 TEE-Bot captured your King! Great match — tap New Match to play again!');
      } else {
        setStatus('TEE-Bot moved! Your turn (White ♔).');
      }
      return;
    }

    if (board[r][c]?.color === 'w') {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-bold">♟️ Mini Chess vs TEE-Bot</h3>
          <p className="text-sm text-slate-600 font-semibold">{status}</p>
        </div>
        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-800 font-bold text-sm hover:bg-indigo-100 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> New Match
        </button>
      </div>

      <div className="grid grid-cols-6 gap-0.5 max-w-[360px] mx-auto border-4 border-indigo-900 rounded-xl overflow-hidden">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const dark = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isMove = legalMoves.some(([mr, mc]) => mr === r && mc === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                className={`aspect-square flex items-center justify-center text-3xl sm:text-4xl font-bold relative cursor-pointer transition ${
                  isSel
                    ? 'bg-amber-300'
                    : isMove
                      ? 'bg-emerald-300'
                      : dark
                        ? 'bg-indigo-200'
                        : 'bg-amber-50'
                }`}
                aria-label={`Square ${r + 1}, ${c + 1}`}
              >
                {cell ? PIECE_UNICODE[cell.color][cell.type] : ''}
                {isMove && !cell && <span className="w-3 h-3 rounded-full bg-emerald-700/70" />}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3B. YOUNG ACHIEVERS (9–10): SCRABBLE-STYLE WORD TILE BUILDER
 * ========================================================================== */
const TILE_POINTS: Record<string, number> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, L: 1,
  M: 3, N: 1, O: 1, P: 3, R: 1, S: 1, T: 1, U: 1, W: 4, Y: 4,
};

const VALID_MINI_DICT = new Set([
  'STAR', 'STARS', 'READ', 'LEARN', 'PLAY', 'RAIN', 'TREE', 'BOOK', 'MATH', 'PLANET',
  'EARTH', 'SMART', 'TRAIN', 'BRAIN', 'HEART', 'WATER', 'LIGHT', 'BRIGHT', 'RIVER', 'SMILE',
  'GREAT', 'TEACH', 'DREAM', 'SHINE', 'SPARK', 'POWER', 'SOUND', 'PEACE', 'UNITY', 'TRUST',
  'CAT', 'DOG', 'SUN', 'RUN', 'FUN', 'HAT', 'PEN', 'ART', 'EAR', 'EAT', 'TEA', 'SEA', 'SET',
  'NET', 'TEN', 'ANT', 'ARE', 'RAT', 'TAR', 'CAR', 'FAR', 'BAR', 'BAT', 'MAT', 'PAT', 'SAT',
  'PART', 'RATE', 'LATE', 'TALE', 'SALE', 'TEAM', 'MEAT', 'HEAT', 'BEAT', 'SEAT', 'NEAR', 'DEAR',
  'FEAR', 'BEAR', 'PEAR', 'CARE', 'DARE', 'HARE', 'RACE', 'FACE', 'PACE', 'LACE', 'CAKE', 'LAKE',
  'MAKE', 'TAKE', 'BAKE', 'NAME', 'GAME', 'SAME', 'TIME', 'LINE', 'FINE', 'MIND', 'KIND', 'FIND',
]);

const RACK_SETS = [
  ['S', 'T', 'A', 'R', 'E', 'N', 'L', 'M'],
  ['B', 'R', 'A', 'I', 'N', 'T', 'E', 'S'],
  ['W', 'A', 'T', 'E', 'R', 'L', 'C', 'K'],
];

const WordTileScrabble: React.FC = () => {
  const [rackIdx, setRackIdx] = useState(0);
  const rack = RACK_SETS[rackIdx];
  const [usedIndices, setUsedIndices] = useState<number[]>([]);
  const [playedWords, setPlayedWords] = useState<{ word: string; pts: number }[]>([]);
  const [feedback, setFeedback] = useState('Tap tiles below to place them on bonus squares and submit your word!');

  const currentWord = usedIndices.map((i) => rack[i]).join('');

  const handleToggleTile = (idx: number) => {
    if (usedIndices.includes(idx)) {
      setUsedIndices((prev) => prev.filter((x) => x !== idx));
    } else if (usedIndices.length < 7) {
      setUsedIndices((prev) => [...prev, idx]);
    }
  };

  const handleSubmitWord = () => {
    if (currentWord.length < 3) {
      setFeedback('Build a word with at least 3 letters!');
      return;
    }
    if (playedWords.some((w) => w.word === currentWord)) {
      setFeedback(`You already scored "${currentWord}"! Try a fresh word.`);
      return;
    }
    const isKnown = VALID_MINI_DICT.has(currentWord);
    // Double letter on slot 2, Triple word if length >= 5
    let pts = usedIndices.reduce((sum, idx, pos) => {
      const base = TILE_POINTS[rack[idx]] || 1;
      return sum + (pos === 2 ? base * 2 : base);
    }, 0);
    if (currentWord.length >= 5) pts *= 2;

    if (isKnown) {
      setPlayedWords((prev) => [{ word: currentWord, pts }, ...prev]);
      setUsedIndices([]);
      setFeedback(`🌟 Brilliant word "${currentWord}"! +${pts} Scrabble points!`);
    } else {
      setFeedback(`🤔 "${currentWord}" isn’t in our quick word list — try another English word like STAR, TEAM, BRAIN, or WATER!`);
    }
  };

  const totalPts = playedWords.reduce((s, w) => s + w.pts, 0);

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-bold">🔤 Word Tile Builder (Scrabble-Style)</h3>
          <p className="text-sm font-semibold text-slate-600">{feedback}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-amber-100 text-amber-950 font-extrabold px-4 py-1.5 rounded-full text-sm">
            🏆 Score: {totalPts} pts
          </span>
          <button
            type="button"
            onClick={() => {
              setRackIdx((i) => (i + 1) % RACK_SETS.length);
              setUsedIndices([]);
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer"
          >
            New Tiles
          </button>
        </div>
      </div>

      {/* Board Slots */}
      <div className="flex justify-center gap-2 flex-wrap">
        {Array.from({ length: 7 }).map((_, slot) => {
          const tileIndex = usedIndices[slot];
          const letter = tileIndex !== undefined ? rack[tileIndex] : '';
          const bonus = slot === 2 ? '2L' : slot === 4 ? '2W' : '';
          return (
            <button
              key={slot}
              type="button"
              onClick={() => tileIndex !== undefined && handleToggleTile(tileIndex)}
              className={`w-12 h-14 sm:w-14 sm:h-16 rounded-xl border-2 flex flex-col items-center justify-center font-display font-bold text-2xl cursor-pointer ${
                letter
                  ? 'bg-amber-200 border-amber-500 text-amber-950 shadow'
                  : bonus === '2L'
                    ? 'bg-sky-50 border-sky-300 text-sky-600 text-xs'
                    : bonus === '2W'
                      ? 'bg-rose-50 border-rose-300 text-rose-600 text-xs'
                      : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
              }`}
            >
              {letter ? (
                <>
                  <span>{letter}</span>
                  <span className="text-[10px] font-sans leading-none">{TILE_POINTS[letter] || 1}</span>
                </>
              ) : (
                <span>{bonus || '·'}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Player Tile Rack */}
      <div className="flex justify-center gap-2 flex-wrap bg-amber-900/10 p-4 rounded-2xl">
        {rack.map((letter, idx) => {
          const used = usedIndices.includes(idx);
          return (
            <button
              key={`${letter}-${idx}`}
              type="button"
              disabled={used}
              onClick={() => handleToggleTile(idx)}
              className="btn-playful w-12 h-14 rounded-xl bg-amber-100 border-2 border-amber-400 flex flex-col items-center justify-center font-display font-bold text-xl text-amber-950 disabled:opacity-30 cursor-pointer"
            >
              <span>{letter}</span>
              <span className="text-[10px] font-sans">{TILE_POINTS[letter] || 1}</span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={handleSubmitWord}
          className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-2.5 font-extrabold cursor-pointer"
        >
          Play Word
        </button>
        <button
          type="button"
          onClick={() => setUsedIndices([])}
          className="rounded-2xl bg-slate-100 text-slate-700 px-5 py-2.5 font-bold cursor-pointer"
        >
          Clear Board
        </button>
      </div>

      {playedWords.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center pt-2">
          {playedWords.map((w) => (
            <span key={w.word} className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
              {w.word} (+{w.pts})
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
