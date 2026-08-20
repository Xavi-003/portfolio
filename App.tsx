import React, { useState, useEffect, Suspense, lazy, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ViewState } from "./types";
import MorphingBackground from "./components/MorphingBackground";
import ParticlesBackground from "./components/ParticlesBackground";
import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import { useFaviconCycler } from "./hooks/useFaviconCycler";
import { useSlideNavigation } from "./hooks/useSlideNavigation";

// Eager preload lazy components after initial render to eliminate chunk-loading delay on tab click
const loadProjects = () => import("./components/Projects");
const loadSkills = () => import("./components/Skills");
const loadAIChat = () => import("./components/AIChat");
const loadCustomCursor = () => import("./components/CustomCursor");
const loadInstallPWA = () => import("./components/InstallPWA").then((module) => ({ default: module.InstallPWA }));

const Projects = lazy(loadProjects);
const Skills = lazy(loadSkills);
const AIChat = lazy(loadAIChat);
const CustomCursor = lazy(loadCustomCursor);
const InstallPWA = lazy(loadInstallPWA);

import { MessageCircle, Gamepad2, Github, Linkedin, BookOpen } from "lucide-react";
import ErrorBoundary from "./components/ErrorBoundary";

import Loader from "./components/Loader";

const VIEWS_LIST: ViewState[] = ["hero", "projects", "skills", "contact"];

const slideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    y: dir > 0 ? 30 : -30,
    scale: 0.99,
  }),
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    y: dir > 0 ? -30 : 30,
    scale: 0.99,
  }),
};

function App() {
  const [view, setView] = useState<ViewState>("hero");
  const [direction, setDirection] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [loadExtras, setLoadExtras] = useState(false);

  // Dynamic Favicon Color Cycling hook
  useFaviconCycler({ enabled: true });

  const navigateToView = useCallback((nextView: ViewState, customDirection?: number) => {
    setView((prevView) => {
      if (nextView === prevView) return prevView;
      const currentIndex = VIEWS_LIST.indexOf(prevView);
      const nextIndex = VIEWS_LIST.indexOf(nextView);
      const dir = customDirection !== undefined ? customDirection : (nextIndex > currentIndex ? 1 : -1);
      setDirection(dir);
      return nextView;
    });
  }, []);

  // Slide navigation on scroll up/down, touch swipes, and arrow keys
  useSlideNavigation({
    currentView: view,
    onNavigate: navigateToView,
    enabled: !loading,
  });

  useEffect(() => {
    if (!loading) {
      // Preload all chunk components immediately in the background so navigation is instant
      loadProjects();
      loadSkills();
      loadAIChat();

      const timer = setTimeout(() => {
        setLoadExtras(true);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  return (
    <>
      <AnimatePresence>
        {loading && <Loader onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      {!loading && (
        <div className="relative w-full min-h-screen overflow-x-hidden lg:overflow-y-hidden overflow-y-auto font-sans text-white selection:bg-neon-violet selection:text-white">
          {loadExtras && (
            <Suspense fallback={null}>
              <CustomCursor />
              <InstallPWA />
            </Suspense>
          )}

          {/* The Background Visuals */}
          <ParticlesBackground />
          <MorphingBackground view={view} />

          {/* Main Content Swapper */}
          <main className="relative z-10 min-h-screen">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              {view === "hero" && (
                <motion.div
                  key="hero"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
                  style={{ willChange: "opacity, transform" }}
                >
                  <Hero onNavigate={navigateToView} />
                </motion.div>
              )}

              {view === "projects" && (
                <motion.div
                  key="projects"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
                  style={{ willChange: "opacity, transform" }}
                >
                  <ErrorBoundary>
                    <Suspense fallback={null}>
                      <Projects />
                    </Suspense>
                  </ErrorBoundary>
                </motion.div>
              )}

              {view === "skills" && (
                <motion.div
                  key="skills"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
                  style={{ willChange: "opacity, transform" }}
                >
                  <ErrorBoundary>
                    <Suspense fallback={null}>
                      <Skills />
                    </Suspense>
                  </ErrorBoundary>
                </motion.div>
              )}

              {view === "contact" && (
                <motion.div
                  key="contact"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
                  style={{ willChange: "opacity, transform" }}
                >
                  <ErrorBoundary>
                    <Suspense fallback={null}>
                      <AIChat />
                    </Suspense>
                  </ErrorBoundary>
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Sticky Navigation */}
          <Navigation currentView={view} onChangeView={navigateToView} />

          {/* Logo / Branding (Fixed) */}
          <div
            className="fixed top-4 left-4 md:top-6 md:left-6 z-50 cursor-pointer group"
            onClick={() => navigateToView("hero")}
          >
            <div className="relative flex items-center gap-2 px-3 py-1.5 rounded-full bg-neon-dark/50 backdrop-blur-md border animate-glow-cycle-logo transition-all duration-300">
              <span className="font-display font-extrabold text-sm md:text-base tracking-wide flex items-center">
                {"Antony Xavier".split("").map((char, index) => (
                  <span
                    key={index}
                    style={{ animationDelay: `${index * -0.15}s` }}
                    className="animate-char-glow inline-block"
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </span>
              <span className="text-[10px] md:text-xs px-1.5 py-0.5 rounded bg-white/5 border border-current text-current font-mono font-bold transition-all duration-300">
                DEV
              </span>
            </div>
          </div>




          {/* Social Links (Fixed) */}
          <div className="fixed top-4 right-4 md:top-6 md:right-6 z-50 flex gap-2 md:gap-3">
            <a
              href="https://xavi-003.github.io/blog/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View Blog"
              className="w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-amber-500/10 backdrop-blur-md border border-amber-500/30 text-amber-400 hover:bg-amber-400 hover:text-black hover:border-amber-400 hover:shadow-[0_0_20px_rgba(251,191,36,0.5)] transition-all duration-300 cursor-pointer"
            >
              <BookOpen size={18} />
            </a>
            <a
              href="https://www.linkedin.com/in/antony-xavier-4b5019333/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View LinkedIn Profile"
              className="w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-sky-500/10 backdrop-blur-md border border-sky-500/30 text-sky-400 hover:bg-sky-400 hover:text-white hover:border-sky-400 hover:shadow-[0_0_20px_rgba(56,189,248,0.5)] transition-all duration-300 cursor-pointer"
            >
              <Linkedin size={18} />
            </a>
            <a
              href="https://github.com/Xavi-003/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View GitHub Profile"
              className="w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white hover:text-black hover:border-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all duration-300 cursor-pointer"
            >
              <Github size={18} />
            </a>
          </div>




          {/* Game Project Trigger */}
          <motion.button
            onClick={() =>
              window.open("https://xavi-003.github.io/mini_game/", "_blank")
            }
            aria-label="Play Mini Games Arcade"
            className="fixed bottom-24 right-4 md:bottom-6 md:right-24 z-50 p-2.5 md:p-3.5 rounded-full backdrop-blur-md border transition-all duration-300 group cursor-pointer animate-glow-cycle-game hover:bg-neon-fuchsia hover:text-white hover:border-neon-fuchsia hover:shadow-[0_0_25px_rgba(232,121,249,0.5)]"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.1 }}
          >
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                repeatDelay: 1,
                ease: "easeInOut",
              }}
            >
              <Gamepad2 size={22} aria-hidden="true" />
            </motion.div>
          </motion.button>

          {/* Chat Trigger (Fixed Bottom Right) - Hide on Contact page */}
          <AnimatePresence>
            {view !== "contact" && (
              <motion.button
                key="chat-trigger"
                onClick={() => navigateToView("contact")}
                aria-label="Open AI Assistant Chat"
                className="fixed bottom-36 right-4 md:bottom-6 md:right-6 z-50 p-2.5 md:p-3.5 rounded-full backdrop-blur-md border transition-all duration-300 group cursor-pointer animate-glow-cycle-chat hover:bg-neon-violet hover:text-white hover:border-neon-violet hover:shadow-[0_0_25px_rgba(124,58,237,0.5)]"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                initial={{ opacity: 0, x: 20, scale: 0 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0, transition: { duration: 0.3 } }}
                transition={{ delay: 1 }}
              >
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <MessageCircle size={22} aria-hidden="true" />
                </motion.div>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}

export default App;
