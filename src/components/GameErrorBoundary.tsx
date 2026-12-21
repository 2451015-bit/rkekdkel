import React from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';

interface GameErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class GameErrorBoundary extends React.Component<
  { children: React.ReactNode },
  GameErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): GameErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || '알 수 없는 화면 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error) {
    // Keep silent in UI telemetry; log only for developer debugging
    console.error('[GameErrorBoundary]', error);
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#0e1014] text-[#EAE6DF] p-6">
        <div className="w-full max-w-md rounded-xl border border-[#7A5E39]/70 bg-[#18130F] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#3A1E1B] border border-[#C84B3C]/60 flex items-center justify-center text-[#FCA5A5] shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-[#F5E6C8]">
                일시적인 화면 오류가 발생했습니다
              </h1>
              <p className="text-xs text-[#C2B196]">
                저장된 게임 기록은 안전하게 보존되어 있습니다.
              </p>
            </div>
          </div>

          <p className="rounded-lg bg-[#110D0A] border border-[#3B2E20] px-3 py-2 text-xs font-mono text-[#D6C7AF] break-words">
            {this.state.message}
          </p>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleRecover}
              className="rpg-btn-press px-4 py-2 rounded-lg text-xs font-semibold border border-[#6E5637] bg-[#241B14] text-[#EFE2C6] hover:border-[#D4A853] whitespace-nowrap"
            >
              화면 복구 시도
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="rpg-btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#C99B42] text-[#18120B] hover:bg-[#E0B358] whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              새로고침
            </button>
          </div>
        </div>
      </div>
    );
  }
}
