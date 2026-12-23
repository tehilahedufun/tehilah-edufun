import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eraser, PenTool, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SpeakButton } from '../common/SpeakButton';
import { TeeMascot } from '../common/TeeMascot';

type TraceCategory = 'uppercase' | 'lowercase' | 'cursive' | 'numbers' | 'shapes' | 'words';

interface TraceTarget {
  label: string;
  value: string;
  hint: string;
  speak: string;
}

const TRACE_SETS: Record<TraceCategory, TraceTarget[]> = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => ({
    label: ch,
    value: ch,
    hint: `Start at the top and trace uppercase ${ch} carefully!`,
    speak: `Let's trace uppercase letter ${ch}!`,
  })),
  lowercase: 'abcdefghijklmnopqrstuvwxyz'.split('').map((ch) => ({
    label: ch,
    value: ch,
    hint: `Stay neatly between the dotted middle line and bottom line for lowercase ${ch}.`,
    speak: `Let's trace lowercase letter ${ch}!`,
  })),
  cursive: 'abcdefghijklmnopqrstuvwxyz'.split('').map((ch) => ({
    label: ch,
    value: ch,
    hint: `Trace smooth, joined cursive handwriting for "${ch}" in one flowing sweep!`,
    speak: `Let's practice cursive handwriting for letter ${ch}!`,
  })),
  numbers: [
    { label: '0', value: '0', hint: 'Start at the top and curve all the way round like an egg!', speak: 'Zero!' },
    { label: '1', value: '1', hint: 'One straight line from top to bottom!', speak: 'Number one!' },
    { label: '2', value: '2', hint: 'Curve around at the top, slide down, and dash across!', speak: 'Number two!' },
    { label: '3', value: '3', hint: 'Two bouncy bumps to the right!', speak: 'Number three!' },
    {
      label: '4 (Open 4)',
      value: '4',
      hint: 'Open 4: Step 1 — Stroke straight down. Step 2 — Dash across to the right. Step 3 — Lift and draw a vertical stroke through the middle!',
      speak: 'Number four! Draw a stroke down, a dash across, and a stroke through the middle.',
    },
    { label: '5', value: '5', hint: 'Down, round tummy, then put a hat on top!', speak: 'Number five!' },
    { label: '6', value: '6', hint: 'Slide down and curl into a neat loop at the bottom!', speak: 'Number six!' },
    { label: '7', value: '7', hint: 'Across the sky and slide down to the bottom!', speak: 'Number seven!' },
    { label: '8', value: '8', hint: 'Make an S and close the gate back to the top!', speak: 'Number eight!' },
    { label: '9', value: '9', hint: 'Make a small circle on top, then a straight line down!', speak: 'Number nine!' },
    { label: '10', value: '10', hint: 'Write 1 followed by 0 to make ten!', speak: 'Number ten!' },
  ],
  shapes: [
    { label: 'Circle', value: 'circle', hint: 'Go all the way round with no corners!', speak: 'Trace the circle!' },
    { label: 'Square', value: 'square', hint: 'Four equal straight sides and four corners!', speak: 'Trace the square!' },
    { label: 'Triangle', value: 'triangle', hint: 'Three straight sides joining three pointy corners!', speak: 'Trace the triangle!' },
    { label: 'Star', value: 'star', hint: 'Follow the five sparkling star points!', speak: 'Trace the star!' },
    { label: 'Heart', value: 'heart', hint: 'Two gentle curves meeting at a point below!', speak: 'Trace the heart!' },
  ],
  words: [
    { label: 'cat', value: 'cat', hint: 'Sound it out as you trace: c - a - t = cat!', speak: 'Trace the word cat!' },
    { label: 'bed', value: 'bed', hint: 'Sound it out: b - e - d = bed!', speak: 'Trace the word bed!' },
    { label: 'pig', value: 'pig', hint: 'Sound it out: p - i - g = pig!', speak: 'Trace the word pig!' },
    { label: 'dog', value: 'dog', hint: 'Sound it out: d - o - g = dog!', speak: 'Trace the word dog!' },
    { label: 'sun', value: 'sun', hint: 'Sound it out: s - u - n = sun!', speak: 'Trace the word sun!' },
    { label: 'cup', value: 'cup', hint: 'Sound it out: c - u - p = cup!', speak: 'Trace the word cup!' },
  ],
};

const PEN_COLORS = ['#FF6B4A', '#0D9488', '#4F46E5', '#EC4899', '#D97706', '#1E293B'];

export const TraceWriteView: React.FC = () => {
  const { recordActivityCompletion } = useApp();
  const [category, setCategory] = useState<TraceCategory>('numbers');
  const [itemIdx, setItemIdx] = useState(4); // Starts showcasing the custom Open 4!
  const [penColor, setPenColor] = useState('#FF6B4A');
  const [strokeCount, setStrokeCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const pointsDrawnRef = useRef(0);

  const list = TRACE_SETS[category];
  const current = list[itemIdx] ?? list[0];

  const renderGuide = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, w, h);

    // Primary school handwriting guide lines (top, dashed middle, baseline)
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(28, 70);
    ctx.lineTo(w - 28, 70);
    ctx.moveTo(28, 290);
    ctx.lineTo(w - 28, 290);
    ctx.stroke();

    ctx.strokeStyle = '#FDBA74';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(28, 180);
    ctx.lineTo(w - 28, 180);
    ctx.stroke();
    ctx.setLineDash([]);

    // Custom authentic OPEN 4 (stroke down, dash across, stroke through the middle)
    if (category === 'numbers' && current.value === '4') {
      ctx.save();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([16, 16]);

      // Stroke 1: Vertical stroke down (left side)
      ctx.beginPath();
      ctx.moveTo(235, 76);
      ctx.lineTo(235, 198);
      ctx.stroke();

      // Stroke 2: Horizontal dash across to the right
      ctx.beginPath();
      ctx.moveTo(235, 198);
      ctx.lineTo(395, 198);
      ctx.stroke();

      // Stroke 3: Vertical stroke through the middle
      ctx.beginPath();
      ctx.moveTo(335, 76);
      ctx.lineTo(335, 290);
      ctx.stroke();

      // Clear numbered start badges (1, 2, 3) so young learners follow the exact open-4 sequence
      ctx.setLineDash([]);
      const drawBadge = (x: number, y: number, num: string) => {
        ctx.fillStyle = '#0D9488';
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(num, x, y);
      };
      drawBadge(205, 86, '1');
      drawBadge(272, 224, '2');
      drawBadge(366, 86, '3');
      ctx.restore();
      return;
    }

    // Basic shapes vector guides
    if (category === 'shapes') {
      ctx.save();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 14;
      ctx.setLineDash([16, 14]);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const cx = w / 2;
      const cy = h / 2;

      if (current.value === 'circle') {
        ctx.beginPath();
        ctx.arc(cx, cy, 105, 0, Math.PI * 2);
        ctx.stroke();
      } else if (current.value === 'square') {
        ctx.strokeRect(cx - 100, cy - 100, 200, 200);
      } else if (current.value === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 110);
        ctx.lineTo(cx + 120, cy + 95);
        ctx.lineTo(cx - 120, cy + 95);
        ctx.closePath();
        ctx.stroke();
      } else if (current.value === 'star') {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 115 : 50;
          const a = (Math.PI / 5) * i - Math.PI / 2;
          const x = cx + r * Math.cos(a);
          const y = cy + r * Math.sin(a);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (current.value === 'heart') {
        ctx.beginPath();
        ctx.moveTo(cx, cy + 95);
        ctx.bezierCurveTo(cx - 140, cy + 5, cx - 125, cy - 110, cx, cy - 35);
        ctx.bezierCurveTo(cx + 125, cy - 110, cx + 140, cy + 5, cx, cy + 95);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Letters, Cursive, Words, and other Numbers
    ctx.save();
    const isWord = category === 'words';
    const isCursive = category === 'cursive';
    const fontSize = isWord ? 150 : isCursive ? 220 : 210;
    const fontFamily = isCursive
      ? 'Caveat, cursive'
      : 'Fredoka, Plus Jakarta Sans, sans-serif';

    ctx.font = `700 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Soft dashed outline guide
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText(current.value, w / 2, h / 2 + 6);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.strokeText(current.value, w / 2, h / 2 + 6);
    ctx.restore();
  };

  useEffect(() => {
    pointsDrawnRef.current = 0;
    setStrokeCount(0);
    setCompleted(false);
    renderGuide();
  }, [category, itemIdx]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    setStrokeCount((s) => s + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    pointsDrawnRef.current += 1;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleCompleteTrace = () => {
    if (pointsDrawnRef.current < 8) return;
    setCompleted(true);
    recordActivityCompletion({
      contentId: `trace-${category}-${current.value}`,
      contentTitle: `Traced ${current.label} (${category})`,
      contentType: 'tracing',
      subject: 'Handwriting & Tracing',
      topic: category,
      score: 1,
      maxScore: 1,
      starsEarned: 1,
    });
  };

  const handleCategoryChange = (cat: TraceCategory) => {
    setCategory(cat);
    setItemIdx(cat === 'numbers' ? 4 : 0);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-pop-in">
      <div className="rounded-3xl bg-gradient-to-r from-sky-50 via-teal-50 to-amber-50 border-2 border-sky-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-600 text-white text-xs font-extrabold">
            <PenTool className="w-3.5 h-3.5" /> Touch, Mouse & Stylus Ready
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
            Trace & Write Studio ✏️
          </h1>
          <p className="text-slate-700 font-semibold text-sm sm:text-base mt-1">
            Practice Uppercase, Lowercase Print, Cursive Handwriting, Open 4 Numbers, Basic Shapes & CVC Words!
          </p>
        </div>
        <TeeMascot
          mood={completed ? 'celebrate' : 'welcome'}
          size="sm"
          message={
            completed
              ? `Super neat handwriting! You traced "${current.label}" and earned a star! Ready for the next one?`
              : current.hint
          }
          className="lg:max-w-md"
        />
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['uppercase', 'ABC Uppercase'],
            ['lowercase', 'abc Lowercase'],
            ['cursive', '✍️ Cursive'],
            ['numbers', '123 Numbers (Open 4)'],
            ['shapes', '🔷 Shapes'],
            ['words', '🧩 Simple Words'],
          ] as [TraceCategory, string][]
        ).map(([cat, label]) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold border-2 cursor-pointer transition ${
              category === cat
                ? 'bg-[#FF6B4A] text-white border-[#FF6B4A] shadow-sm'
                : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main Tracing Workspace */}
      <div className="card-storybook rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Now Tracing: <span className={category === 'cursive' ? 'font-cursive text-4xl text-teal-700' : 'text-teal-700'}>{current.label}</span>
            </span>
            <SpeakButton text={`${current.speak} ${current.hint}`} label="Hear Tip" size="sm" />
          </div>

          <div className="flex items-center gap-2">
            {PEN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPenColor(c)}
                className={`w-8 h-8 rounded-full border-4 cursor-pointer transition ${
                  penColor === c ? 'border-slate-900 scale-110' : 'border-white shadow'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select pen colour ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Interactive Drawing Canvas */}
        <div className="rounded-3xl border-4 border-sky-200 bg-[#FFFDF7] overflow-hidden touch-none shadow-inner">
          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-[290px] sm:h-[360px] cursor-crosshair block"
            aria-label={`Tracing canvas for ${current.label}`}
          />
        </div>

        {/* Bottom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setItemIdx((i) => (i - 1 + list.length) % list.length)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-3 font-extrabold text-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>
            <button
              type="button"
              onClick={() => {
                pointsDrawnRef.current = 0;
                setStrokeCount(0);
                setCompleted(false);
                renderGuide();
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 px-4 py-3 font-extrabold text-sm cursor-pointer"
            >
              <Eraser className="w-4 h-4" /> Erase / Reset
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!completed ? (
              <button
                type="button"
                disabled={strokeCount === 0}
                onClick={handleCompleteTrace}
                className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-emerald-600 text-white px-5 py-3 font-extrabold text-sm disabled:opacity-40 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> I Traced It! (+1 ⭐)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  pointsDrawnRef.current = 0;
                  setStrokeCount(0);
                  setCompleted(false);
                  renderGuide();
                }}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-100 text-amber-900 px-4 py-3 font-extrabold text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Trace Again
              </button>
            )}
            <button
              type="button"
              onClick={() => setItemIdx((i) => (i + 1) % list.length)}
              className="btn-playful inline-flex items-center gap-1.5 rounded-2xl bg-teal-600 text-white px-5 py-3 font-extrabold text-sm cursor-pointer"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Picker Pills */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
          {list.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setItemIdx(idx)}
              className={`min-w-[40px] px-2.5 py-1.5 rounded-xl text-sm font-bold cursor-pointer transition ${
                idx === itemIdx
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-amber-100'
              } ${category === 'cursive' ? 'font-cursive text-xl' : ''}`}
            >
              {item.value === '4' && category === 'numbers' ? '4*' : item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
