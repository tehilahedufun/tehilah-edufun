import React, { useMemo, useState } from 'react';
import { HelpCircle, Search, Sparkles } from 'lucide-react';
import { ASK_CATEGORIES, SEED_ASK_ANSWERS } from '../../data/seedAskAnswer';
import type { AskCategory } from '../../types/models';
import { SpeakButton } from '../common/SpeakButton';
import { TeeMascot } from '../common/TeeMascot';

export const AskAnswerView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<AskCategory | 'All'>('All');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string>(SEED_ASK_ANSWERS[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SEED_ASK_ANSWERS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.answer.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-pop-in">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-r from-amber-50 via-yellow-50 to-sky-50 border-2 border-amber-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-extrabold">
            <HelpCircle className="w-3.5 h-3.5" /> Curated Safe Educational Q&A Bank
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Ask & Answer Wonder Hub 💡
          </h1>
          <p className="text-slate-700 font-semibold">
            Explore curious questions across Science, Nature, Animals, Maths, English, Geography, Nigeria, Phonics, Numeracy & Everyday Knowledge — with Read-Aloud!
          </p>
        </div>
        <TeeMascot
          mood="thinking"
          size="sm"
          message="Curious minds ask awesome questions! Tap any question to read or listen to the answer!"
          className="lg:max-w-md"
        />
      </section>

      {/* Search + 10 Category Chips */}
      <div className="bg-white border-2 border-[#F1E7D5] rounded-3xl p-4 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ask a question (e.g. sky, rainbow, Nigeria, teeth)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-2 border-slate-200 font-semibold text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold border-2 cursor-pointer transition ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
            }`}
          >
            🌈 All Categories ({SEED_ASK_ANSWERS.length})
          </button>
          {ASK_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold border-2 cursor-pointer transition ${
                selectedCategory === cat.name
                  ? 'bg-[#FF6B4A] text-white border-[#FF6B4A]'
                  : `${cat.color} hover:opacity-90`
              }`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Q&A Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((item) => {
          const isOpen = openId === item.id;
          return (
            <article
              key={item.id}
              className={`card-storybook rounded-3xl p-5 sm:p-6 space-y-3 ${
                isOpen ? 'border-[#FF6B4A] ring-2 ring-orange-100' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setOpenId(item.id)}
                  className="text-left flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-2xl">{item.emoji}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                      {item.category}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900">{item.question}</h2>
                </button>
                <SpeakButton
                  text={`${item.question}. ${item.answer} Fun fact: ${item.funFact}`}
                  label="Listen"
                  size="sm"
                />
              </div>

              <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed">{item.answer}</p>

              <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 text-xs sm:text-sm font-bold text-teal-950 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Fun Fact:</strong> {item.funFact}
                </span>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full card-storybook rounded-3xl p-8 text-center">
            <TeeMascot
              mood="thinking"
              message="I don’t have that exact question in my curated wonder bank yet! Try another word or browse the 10 categories above."
              className="max-w-lg mx-auto text-left"
            />
          </div>
        )}
      </div>
    </div>
  );
};
