import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Globe, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BASE_PRICE_NGN, formatDualPrice, NGN_PER_USD } from '../../utils/pricing';
import { TeeMascot } from '../common/TeeMascot';

export const PricingView: React.FC = () => {
  const { backendMode, parent, activateDemoSubscription, navigate } = useApp();
  const [displayCurrency, setDisplayCurrency] = useState<'BOTH' | 'NGN' | 'USD'>('BOTH');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'termly'>('monthly');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const amountNgn = billingPeriod === 'monthly' ? BASE_PRICE_NGN : BASE_PRICE_NGN * 3;
  const price = formatDualPrice(amountNgn, NGN_PER_USD);

  const handleSubscribe = () => {
    activateDemoSubscription();
    setCheckoutSuccess(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8 animate-pop-in">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5 text-[#FF6B4A]" /> Simple, Family-Friendly Membership
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900">
          One Joyful Plan for the Whole Family
        </h1>
        <p className="text-slate-600 font-semibold">
          Priced transparently at <strong>₦6,000 / month</strong> with automatic US Dollar equivalent for diaspora and international families.
        </p>

        {/* Currency Display Toggle */}
        <div className="inline-flex items-center gap-1 bg-white border-2 border-[#F1E7D5] rounded-2xl p-1.5 mt-2">
          {(
            [
              ['BOTH', '🇳🇬 ₦ NGN + 🇺🇸 $ USD'],
              ['NGN', '🇳🇬 Naira (₦)'],
              ['USD', '🇺🇸 US Dollars ($)'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDisplayCurrency(mode)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                displayCurrency === mode ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-amber-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Pricing Card */}
      <div className="card-storybook rounded-[2rem] p-6 sm:p-10 border-amber-300 bg-white grid md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBillingPeriod('monthly')}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer border-2 ${
                billingPeriod === 'monthly'
                  ? 'bg-[#FF6B4A] text-white border-[#FF6B4A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              Monthly (₦6,000)
            </button>
            <button
              type="button"
              onClick={() => setBillingPeriod('termly')}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer border-2 ${
                billingPeriod === 'termly'
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              School Term — 3 Months (₦18,000)
            </button>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Tehilah EduFun Family All-Access Pass
            </h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              {(displayCurrency === 'BOTH' || displayCurrency === 'NGN') && (
                <span className="font-display text-5xl font-bold text-slate-950">{price.ngn}</span>
              )}
              {(displayCurrency === 'BOTH' || displayCurrency === 'USD') && (
                <span
                  className={
                    displayCurrency === 'USD'
                      ? 'font-display text-5xl font-bold text-teal-700'
                      : 'inline-flex items-center gap-1 px-3.5 py-1.5 rounded-2xl bg-emerald-100 text-emerald-950 font-display text-2xl font-bold'
                  }
                >
                  {displayCurrency === 'BOTH' ? `≈ ${price.usd}` : price.usd}
                </span>
              )}
              <span className="text-sm font-bold text-slate-500">
                / {billingPeriod === 'monthly' ? 'month' : '3-month term'}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-1.5 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-teal-600" /> {price.rateNote}
            </p>
          </div>

          <ul className="grid sm:grid-cols-2 gap-2.5 text-sm font-semibold text-slate-700 pt-2">
            {[
              'Up to 4 Child Profiles (Ages 3–10)',
              'Full Nigerian & British Curricula',
              'Lesson → Test → Playtime Reward Loop',
              'Common Entrance Mock Exams + Answer Guides',
              'All 16 Play Zone Educational Games',
              'Story Corner + Highlighted Read-Aloud',
              'Trace & Write (Cursive + Open 4)',
              'Music, Rhymes & Bedtime Lullabies',
              'Parent Progress & Strengths Reports',
              '100% Ad-Free & Child-Safe Environment',
            ].map((perk) => (
              <li key={perk} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5 rounded-3xl bg-[#FFFBF2] border-2 border-amber-200 p-6 space-y-5">
          <TeeMascot
            mood="celebrate"
            size="sm"
            message="One family pass unlocks every single adventure, lesson, story, and Common Entrance mock!"
          />

          {checkoutSuccess || parent?.subscriptionStatus === 'active' ? (
            <div className="rounded-2xl bg-emerald-100 border-2 border-emerald-400 p-4 space-y-3 text-center">
              <p className="font-display text-lg font-bold text-emerald-950">
                🎉 Family Membership Active!
              </p>
              <p className="text-xs font-semibold text-emerald-800">
                {backendMode === 'demo'
                  ? 'Activated in Local Demo Checkout mode. Connect Paystack/Flutterwave/Stripe webhooks for live billing.'
                  : 'Your family subscription is active.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('child_home')}
                className="btn-playful w-full rounded-xl bg-emerald-600 text-white py-3 font-extrabold text-sm cursor-pointer"
              >
                Start Learning Now →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleSubscribe}
                className="btn-playful w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF6B4A] text-white py-4 px-5 font-extrabold text-base cursor-pointer"
              >
                <CreditCard className="w-5 h-5" />
                Subscribe — {price.ngn} ({price.usd})
              </button>
              <p className="text-[11px] font-semibold text-slate-500 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                Supports Paystack (NGN Cards / Transfer) & International USD Cards in production
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
