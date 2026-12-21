import React from "react";
import { ArrowRight, Terminal, FileText, ChevronDown } from "lucide-react";
import { ViewState } from "../types";

interface HeroProps {
  onNavigate: (view: ViewState) => void;
}

const CHAR_GRADIENTS = [
  'from-cyan-400 to-blue-500',
  'from-fuchsia-400 to-pink-500',
  'from-violet-400 to-purple-600',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-rose-400 to-red-500',
  'from-teal-400 to-cyan-500',
  'from-sky-400 to-indigo-500'
] as const;

const LINE_ONE = "Architecting";
const LINE_TWO = "The Future";

const getCharGradient = (index: number) => CHAR_GRADIENTS[index % CHAR_GRADIENTS.length];

const CHAR_STEP_MS = 45;
const TOTAL_CHARS = LINE_ONE.length + LINE_TWO.length;

const HeroTitle: React.FC = () => {
  return (
    <div className="mb-4 sm:mb-6 flex flex-col justify-center items-center px-2 min-w-0 w-full">
      <h1
        className="text-[clamp(2.25rem,1rem+6vw,5.6rem)] font-display font-bold leading-[1.05] tracking-tighter flex flex-col justify-center items-center text-center min-w-0 break-words"
      >
        <span className="flex items-center justify-center flex-wrap">
          {LINE_ONE.split('').map((char, index) => (
            <span
              key={index}
              className="type-char type-char-caret inline-block"
              style={{ animationDelay: `${index * CHAR_STEP_MS}ms` }}
            >
              <span className={`bg-clip-text text-transparent bg-gradient-to-r ${getCharGradient(index)}`}>
                {char}
              </span>
            </span>
          ))}
        </span>

        <span className="flex items-center justify-center flex-wrap mt-1 md:mt-2">
          {LINE_TWO.split('').map((char, index) => (
            <span
              key={index}
              className="type-char type-char-caret inline-block"
              style={{ animationDelay: `${(LINE_ONE.length + index) * CHAR_STEP_MS}ms` }}
            >
              <span className={`bg-clip-text text-transparent bg-gradient-to-r ${getCharGradient(index + 12)}`}>
                {char === ' ' ? '\u00A0' : char}
              </span>
            </span>
          ))}
          <span
            aria-hidden="true"
            className="final-caret inline-block w-1.5 h-8 sm:h-10 md:w-3 md:h-16 bg-neon-purple ml-1 shadow-[0_0_12px_rgba(176,38,255,0.8)] align-middle shrink-0"
            style={{ animationDelay: `${TOTAL_CHARS * CHAR_STEP_MS}ms` }}
          />
        </span>
      </h1>
    </div>
  );
};

const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  return (
    <section className="min-h-dvh lg:h-dvh w-full flex flex-col items-center justify-center text-center px-4 pt-20 pb-24 sm:py-24 lg:py-0 relative z-10 overflow-x-clip">
      {/* Ambient Glowing Orbs (pure radial gradients + CSS compositor animation) */}
      <div
        aria-hidden="true"
        className="orb-drift-1 absolute top-[-10%] left-[-5%] w-[32rem] h-[32rem] md:w-[60rem] md:h-[60rem] rounded-full pointer-events-none z-[5]"
        style={{
          background: "radial-gradient(circle, rgba(124,58,237,0.16) 0%, transparent 60%)",
        }}
      />
      <div
        aria-hidden="true"
        className="orb-drift-2 absolute bottom-[-10%] right-[-5%] w-[28rem] h-[28rem] md:w-[55rem] md:h-[55rem] rounded-full pointer-events-none z-[5]"
        style={{
          background: "radial-gradient(circle, rgba(217,70,239,0.13) 0%, transparent 60%)",
        }}
      />

      {/* Readability Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(5,1,10,0.75)_0%,rgba(5,1,10,0.4)_45%,transparent_100%)]"
      />

      <div className="max-w-5xl relative z-20 w-full">
        <div className="hero-float flex flex-col items-center w-full">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0a0015]/88 md:bg-black/60 border border-white/15 mb-4 sm:mb-8 md:backdrop-blur-md shadow-lg shadow-neon-purple/10">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-purple opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-fuchsia"></span>
            </span>
            <span className="text-xs font-mono text-neon-fuchsia tracking-widest uppercase font-bold">
              Senior Full Stack Developer
            </span>
          </div>

          {/* Main Title */}
          <HeroTitle />

          <p className="text-sm sm:text-lg md:text-xl text-indigo-100 max-w-2xl mx-auto mb-6 sm:mb-10 leading-relaxed font-semibold px-2">
            Designing high-performance distributed systems and fluid user
            interfaces.
            <br className="hidden sm:block" />{" "}
            Specializing in{" "}
            <span className="text-neon-fuchsia font-bold">React</span>,{" "}
            <span className="text-neon-violet font-bold">Node.js</span>, and{" "}
            <span className="text-white font-bold">Cloud Native</span>{" "}
            Architecture.
          </p>

          {/* CTA Buttons (44px+ minimum height for touch) */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-2 w-full max-w-xs sm:max-w-none">
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="group w-full sm:w-auto min-h-11 justify-center relative px-7 py-3 sm:py-3.5 bg-white text-black font-bold rounded-full overflow-hidden flex items-center gap-2 transition-transform duration-200 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(255,255,255,0.5)] z-30 cursor-pointer"
            >
              <span className="relative z-10 text-black font-bold">
                View Projects
              </span>
              <ArrowRight className="relative z-10 w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate("contact")}
              className="w-full sm:w-auto min-h-11 justify-center px-7 py-3 sm:py-3.5 border border-white/25 bg-[#0a0015]/88 md:bg-black/40 md:backdrop-blur-md rounded-full hover:bg-white/10 hover:border-neon-purple/50 transition-colors duration-200 text-white hover:text-neon-purple shadow-lg flex items-center gap-2 z-30 cursor-pointer"
            >
              <Terminal size={18} aria-hidden="true" />
              <span>Execute Protocol</span>
            </button>

            <a
              href="./resume.pdf"
              download="Antony_Xavier_Resume.pdf"
              className="w-full sm:w-auto min-h-11 justify-center px-7 py-3 sm:py-3.5 border border-white/25 bg-[#0a0015]/88 md:bg-black/40 md:backdrop-blur-md rounded-full hover:bg-white/10 hover:border-amber-400/50 transition-colors duration-200 text-white hover:text-amber-400 shadow-lg flex items-center gap-2 z-30 cursor-pointer"
            >
              <FileText size={18} aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>

          {/* Scroll Down Indicator */}
          <button
            type="button"
            onClick={() => onNavigate("projects")}
            aria-label="Scroll to projects section"
            className="mt-6 sm:mt-10 min-h-11 px-4 flex flex-col items-center justify-center cursor-pointer group rounded-full"
          >
            <span className="text-[11px] font-mono tracking-widest text-gray-300 uppercase group-hover:text-white transition-colors mb-1">
              Scroll or Swipe to Navigate
            </span>
            <span className="chevron-bob text-gray-300 group-hover:text-neon-violet transition-colors" aria-hidden="true">
              <ChevronDown size={20} />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
