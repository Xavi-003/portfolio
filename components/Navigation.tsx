import React, { useRef } from 'react';
import { Home, Briefcase, Cpu, MessageSquare } from 'lucide-react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  onPrefetchView?: (view: ViewState) => void;
}

const navItems: Array<{ id: ViewState; icon: typeof Home; label: string }> = [
  { id: 'hero', icon: Home, label: 'Home' },
  { id: 'projects', icon: Briefcase, label: 'Work' },
  { id: 'skills', icon: Cpu, label: 'Skills' },
  { id: 'contact', icon: MessageSquare, label: 'Connect' },
];

const Navigation: React.FC<NavigationProps> = ({ currentView, onChangeView, onPrefetchView }) => {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = Math.max(0, navItems.findIndex((item) => item.id === currentView));

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let newIndex = index;
    switch (e.key) {
      case 'ArrowRight':
        newIndex = (index + 1) % navItems.length;
        break;
      case 'ArrowLeft':
        newIndex = (index - 1 + navItems.length) % navItems.length;
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = navItems.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    buttonRefs.current[newIndex]?.focus();
    onChangeView(navItems[newIndex].id);
  };

  return (
    <nav
      aria-label="Main Navigation"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom,0px))] md:bottom-8 left-1/2 -translate-x-1/2 z-[100]"
    >
      <div
        className="relative flex items-center gap-2 p-1.5 rounded-full bg-[#0a0015]/90 md:bg-neon-dark/55 md:backdrop-blur-md border border-white/15 shadow-[0_0_15px_rgba(124,58,237,0.18)]"
        role="tablist"
      >
        {/* Sliding active tab indicator (pure CSS transform, no framer-motion layoutId) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 left-1.5 w-11 h-11 md:w-12 md:h-12 rounded-full border animate-glow-cycle-nav transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            willChange: 'transform',
            transform: `translate3d(calc(${activeIndex} * (100% + 0.5rem)), 0, 0)`,
          }}
        />

        {navItems.map((item, index) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              ref={(el) => { buttonRefs.current[index] = el; }}
              onClick={() => onChangeView(item.id)}
              onPointerEnter={() => onPrefetchView?.(item.id)}
              onFocus={() => onPrefetchView?.(item.id)}
              onTouchStart={() => onPrefetchView?.(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              tabIndex={isActive ? 0 : -1}
              aria-label={`Navigate to ${item.label} section`}
              aria-selected={isActive}
              role="tab"
              className="relative group flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-full transition-colors duration-150 cursor-pointer z-10"
            >
              <Icon
                size={20}
                aria-hidden="true"
                className={`transition-transform duration-150 ${isActive ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.6)] scale-110' : 'text-gray-300 group-hover:text-white group-hover:scale-105'}`}
              />

              {/* Hover tooltip (fine-pointer devices only) */}
              <span className="hidden [@media(hover:hover)]:block absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/90 text-white text-xs rounded opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/15">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;