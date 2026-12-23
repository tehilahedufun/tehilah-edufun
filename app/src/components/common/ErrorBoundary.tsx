import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFFBF2] p-6 text-center">
          <div className="max-w-md rounded-3xl bg-white border-2 border-amber-200 p-8 shadow-lg space-y-4">
            <div className="text-5xl">🌟</div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Oops! TEE hit a small bump
            </h1>
            <p className="text-sm text-slate-600 font-medium">
              Let’s refresh the page so you can jump right back into your learning adventure!
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 font-extrabold text-sm cursor-pointer"
            >
              Reload Tehilah EduFun
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
