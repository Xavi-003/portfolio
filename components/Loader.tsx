import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Cpu } from 'lucide-react';

interface LoaderProps {
  onComplete?: () => void;
  variant?: 'full' | 'spinner';
}

const STEPS = [
  { text: "CORE_SEC_INIT", delay: 100 },
  { text: "VIRTUAL_DOM_MOUNT", delay: 150 },
  { text: "NET_STACK_READY", delay: 120 },
  { text: "PORTFOLIO_LOADED", delay: 80 }
];

const Loader: React.FC<LoaderProps> = ({ onComplete, variant = 'full' }) => {
  const [activeStep, setActiveStep] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (variant === 'spinner') return;

    let currentIndex = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const processStep = () => {
      if (currentIndex >= STEPS.length) {
        if (onCompleteRef.current) timeoutId = setTimeout(onCompleteRef.current, 600);
        return;
      }
      setActiveStep(currentIndex);
      currentIndex++;
      timeoutId = setTimeout(processStep, STEPS[currentIndex - 1].delay);
    };

    timeoutId = setTimeout(processStep, 100);
    return () => clearTimeout(timeoutId);
  }, [variant]);

  if (variant === 'spinner') {
    return createPortal(
      <div className="fixed inset-0 z-[40] flex flex-col items-center justify-center p-8 bg-[#05010a]/85 pointer-events-none">
        <div className="relative flex items-center justify-center pointer-events-auto">
          <div className="absolute inset-0 rounded-full bg-neon-violet/25 motion-safe:animate-pulse" />

          <svg className="w-32 h-32 md:w-48 md:h-48 drop-shadow-[0_0_20px_rgba(232,121,249,0.6)] relative z-10" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="hex-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="50%" stopColor="#d946ef" />
                <stop offset="100%" stopColor="#e879f9" />
              </linearGradient>
            </defs>

            <polygon
              points="50 3, 93 25, 93 75, 50 97, 7 75, 7 25"
              fill="rgba(124, 58, 237, 0.1)"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            <polygon
              points="50 3, 93 25, 93 75, 50 97, 7 75, 7 25"
              fill="none"
              stroke="url(#hex-gradient)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <polygon
              points="50 25, 72 37, 72 63, 50 75, 28 63, 28 37"
              fill="url(#hex-gradient)"
              className="mix-blend-screen motion-safe:animate-pulse"
              style={{ transformOrigin: "50px 50px" }}
            />

            <text
              x="50"
              y="58"
              textAnchor="middle"
              className="fill-white font-mono font-bold text-[18px]"
              style={{ userSelect: 'none' }}
            >
              &lt;/&gt;
            </text>
          </svg>
        </div>
      </div>,
      document.body
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-[#05010a] flex flex-col items-center justify-center p-6 sm:p-10">
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)" }}
      />

      <div className="w-full max-w-sm relative z-10">
        <div className="flex justify-center mb-16">
          <div className="relative p-8 rounded-[2rem] bg-white/5 border border-white/10 shadow-[0_0_50px_rgba(124,58,237,0.15)] overflow-hidden">
            <Cpu size={56} className="text-white relative z-10" />
          </div>
        </div>

        <div className="space-y-8">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-4 py-1 px-4 rounded-full bg-white/5 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-neon-fuchsia shadow-[0_0_8px_#e879f9] motion-safe:animate-pulse" />
              <span className="text-[10px] font-mono tracking-[0.2em] text-neon-fuchsia font-bold uppercase">
                {STEPS[activeStep].text}
              </span>
            </div>
          </div>

          <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-[1px]">
            <div
              className="h-full bg-gradient-to-r from-neon-violet to-neon-fuchsia rounded-full transition-all duration-300"
              style={{ width: `${((activeStep + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          <div className="flex justify-between items-center px-1">
            <div className="flex gap-2">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`w-1 h-3 rounded-sm transition-colors duration-200 ${i <= activeStep ? 'bg-neon-violet' : 'bg-white/10'}`}
                />
              ))}
            </div>
            <span className="text-[12px] font-mono text-white tracking-widest font-bold tabular-nums">
              <span className="text-white/40">LOAD_STAT:</span> {Math.round(((activeStep + 1) / STEPS.length) * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Loader;
