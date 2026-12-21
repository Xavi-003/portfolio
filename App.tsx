import React, { useState, useEffect, Suspense, lazy, useCallback, useRef } from "react";
import { ViewState } from "./types";
import MorphingBackground from "./components/MorphingBackground";
import ParticlesBackground from "./components/ParticlesBackground";
import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import ErrorBoundary from "./components/ErrorBoundary";
import { useFaviconCycler } from "./hooks/useFaviconCycler";
import { useSlideNavigation } from "./hooks/useSlideNavigation";
import { MessageCircle, Gamepad2, Github, Linkedin, BookOpen } from "lucide-react";

const loadProjects = () => import("./components/Projects");
const loadSkills = () => import("./components/Skills");
const loadAIChat = () => import("./components/AIChat");
const loadCustomCursor = () => import("./components/CustomCursor");
const loadInstallPWA = () => import("./components/InstallPWA").then((module) => ({ default: module.InstallPWA }));

// Store resolved components directly so React renders them synchronously
// with zero React.lazy suspension or blank Suspense fallback frame on first navigation
const resolvedViewComponents: Partial<Record<ViewState, React.ComponentType>> = {};
const inflightViewLoads: Partial<Record<ViewState, Promise<React.ComponentType>>> = {};

const loadViewComponent = (target: ViewState): Promise<React.ComponentType | null> => {
  if (target === "hero") return Promise.resolve(null);
  const existing = resolvedViewComponents[target];
  if (existing) return Promise.resolve(existing);
  const inflight = inflightViewLoads[target];
  if (inflight) return inflight;

  const loader =
    target === "projects"
      ? loadProjects
      : target === "skills"
        ? loadSkills
        : loadAIChat;

  const promise = loader().then((mod) => {
    resolvedViewComponents[target] = mod.default;
    delete inflightViewLoads[target];
    return mod.default;
  }).catch((err) => {
    delete inflightViewLoads[target];
    throw err;
  });

  inflightViewLoads[target] = promise;
  return promise;
};

const isViewReady = (target: ViewState): boolean =>
  target === "hero" || Boolean(resolvedViewComponents[target]);

const CustomCursor = lazy(loadCustomCursor);
const InstallPWA = lazy(loadInstallPWA);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const VIEWS_LIST: ViewState[] = ["hero", "projects", "skills", "contact"];
const TRANSITION_DURATION_MS = 320;

function App() {
  const [view, setView] = useState<ViewState>("hero");
  const [exitingView, setExitingView] = useState<ViewState | null>(null);
  const [direction, setDirection] = useState<number>(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [enableCursor, setEnableCursor] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const hasMountedViewRef = useRef(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const viewRef = useRef<ViewState>("hero");
  const navRequestRef = useRef(0);

  // Dynamic Favicon Color Cycling hook
  useFaviconCycler({ enabled: true });

  const commitViewTransition = useCallback((nextView: ViewState, customDirection?: number) => {
    const prevView = viewRef.current;
    if (nextView === prevView) return;

    const currentIndex = VIEWS_LIST.indexOf(prevView);
    const nextIndex = VIEWS_LIST.indexOf(nextView);
    const dir = customDirection !== undefined ? customDirection : (nextIndex > currentIndex ? 1 : -1);

    hasMountedViewRef.current = true;
    viewRef.current = nextView;
    setDirection(dir);
    setExitingView(prevView);
    setView(nextView);

    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    exitTimerRef.current = setTimeout(() => {
      exitTimerRef.current = null;
      setExitingView(null);
    }, TRANSITION_DURATION_MS);
  }, []);

  const navigateToView = useCallback((nextView: ViewState, customDirection?: number) => {
    if (nextView === viewRef.current) return;
    const requestId = ++navRequestRef.current;

    // If component is already resolved in memory, transition immediately with zero blank frame
    if (isViewReady(nextView)) {
      setIsNavigating(false);
      commitViewTransition(nextView, customDirection);
      return;
    }

    // Otherwise keep current view visible with a subtle top loading bar until component resolves
    setIsNavigating(true);
    loadViewComponent(nextView)
      .then(() => {
        if (navRequestRef.current !== requestId) return;
        setIsNavigating(false);
        commitViewTransition(nextView, customDirection);
      })
      .catch(() => {
        if (navRequestRef.current !== requestId) return;
        setIsNavigating(false);
      });
  }, [commitViewTransition]);

  const prefetchView = useCallback((target: ViewState) => {
    void loadViewComponent(target);
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  // Slide navigation on scroll up/down, touch swipes, and arrow keys
  useSlideNavigation({
    currentView: view,
    onNavigate: navigateToView,
    enabled: true,
  });

  useEffect(() => {
    // Only load custom cursor on fine-pointer desktop devices
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (isFinePointer) {
      setEnableCursor(true);
    }

    // Listen for PWA install prompt without eagerly loading InstallPWA chunk
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);

    // Defer background chunk prefetch well past initial load / TBT window
    // and skip on slow / save-data connections
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const isSlowOrSaveData = Boolean(
      conn?.saveData || (conn?.effectiveType && /2g/.test(conn.effectiveType))
    );

    let idleId: number | undefined;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    if (!isSlowOrSaveData) {
      const schedulePrefetch = () => {
        const run = () => {
          void loadViewComponent("projects");
          void loadViewComponent("skills");
          void loadViewComponent("contact");
        };
        if ("requestIdleCallback" in window) {
          idleId = window.requestIdleCallback(run, { timeout: 5000 });
        } else {
          fallbackTimer = setTimeout(run, 1500);
        }
      };

      const delayTimer = setTimeout(schedulePrefetch, 3500);
      return () => {
        window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
        clearTimeout(delayTimer);
        if (idleId !== undefined) window.cancelIdleCallback(idleId);
        if (fallbackTimer !== undefined) clearTimeout(fallbackTimer);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    };
  }, []);

  const enterAnimationClass = hasMountedViewRef.current
    ? (direction >= 0 ? "view-enter-up" : "view-enter-down")
    : "";
  const exitAnimationClass = direction >= 0 ? "view-exit-up" : "view-exit-down";

  const renderViewContent = (targetView: ViewState) => {
    if (targetView === "hero") return <Hero onNavigate={navigateToView} />;
    const ViewComponent = resolvedViewComponents[targetView];
    if (!ViewComponent) return null;
    return (
      <ErrorBoundary>
        <ViewComponent />
      </ErrorBoundary>
    );
  };

  return (
    <div className="relative w-full min-h-dvh overflow-x-clip lg:overflow-y-hidden overflow-y-auto font-sans text-white selection:bg-neon-violet selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-black focus:font-bold"
      >
        Skip to content
      </a>

      {/* Subtle top progress indicator only while a lazy view chunk is downloading */}
      {isNavigating && (
        <div
          role="progressbar"
          aria-label="Loading section"
          className="fixed top-0 inset-x-0 h-[2px] z-[200] overflow-hidden pointer-events-none"
        >
          <div className="nav-loading-bar h-full w-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-violet-500" />
        </div>
      )}

      {enableCursor && (
        <Suspense fallback={null}>
          <CustomCursor />
        </Suspense>
      )}

      {installPrompt && (
        <Suspense fallback={null}>
          <InstallPWA
            deferredPrompt={installPrompt}
            onInstalled={() => setInstallPrompt(null)}
          />
        </Suspense>
      )}

      {/* Background Visuals */}
      <ParticlesBackground />
      <MorphingBackground view={view} />

      {/* Main Content Swapper with dual-layer directional cross-slide (never flashes blank) */}
      <main id="main-content" className="relative z-10 min-h-dvh grid">
        {exitingView && exitingView !== view && (
          <div
            key={`exit-${exitingView}`}
            aria-hidden="true"
            className={`col-start-1 row-start-1 min-w-0 ${exitAnimationClass}`}
          >
            {renderViewContent(exitingView)}
          </div>
        )}
        <div
          key={`active-${view}`}
          className={`col-start-1 row-start-1 min-w-0 ${enterAnimationClass}`}
        >
          {renderViewContent(view)}
        </div>
      </main>

      {/* Responsive Top Header (prevents overlap down to 320px) */}
      <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between gap-2 px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none">
        <button
          type="button"
          onClick={() => navigateToView("hero")}
          aria-label="Go to home section"
          className="pointer-events-auto relative flex items-center gap-2 min-h-11 px-3 py-1.5 rounded-full bg-[#0a0015]/88 md:bg-neon-dark/50 md:backdrop-blur-md border animate-glow-cycle-logo transition-transform duration-200 hover:scale-[1.03] cursor-pointer shrink-0"
        >
          <span className="font-display font-bold text-sm md:text-base tracking-wide">
            <span className="hidden min-[380px]:inline bg-gradient-to-r from-cyan-300 via-fuchsia-300 via-60% to-violet-300 bg-clip-text text-transparent">
              Antony Xavier
            </span>
            <span className="min-[380px]:hidden bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-violet-300 bg-clip-text text-transparent">
              AX
            </span>
          </span>
          <span className="hidden min-[360px]:inline-block text-[10px] md:text-xs px-1.5 py-0.5 rounded bg-white/5 border border-current text-current font-mono font-bold">
            DEV
          </span>
        </button>

        <div className="pointer-events-auto flex items-center gap-2 md:gap-3 shrink-0">
          <a
            href="https://xavi-003.github.io/blog/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Blog"
            className="w-11 h-11 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-[#0a0015]/88 md:bg-amber-500/10 md:backdrop-blur-md border border-amber-500/35 text-amber-400 hover:bg-amber-400 hover:text-black hover:border-amber-400 transition-colors duration-200 cursor-pointer"
          >
            <BookOpen size={18} aria-hidden="true" />
          </a>
          <a
            href="https://www.linkedin.com/in/antony-xavier-4b5019333/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View LinkedIn Profile"
            className="w-11 h-11 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-[#0a0015]/88 md:bg-sky-500/10 md:backdrop-blur-md border border-sky-500/35 text-sky-400 hover:bg-sky-400 hover:text-white hover:border-sky-400 transition-colors duration-200 cursor-pointer"
          >
            <Linkedin size={18} aria-hidden="true" />
          </a>
          <a
            href="https://github.com/Xavi-003/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View GitHub Profile"
            className="w-11 h-11 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-[#0a0015]/88 md:bg-white/10 md:backdrop-blur-md border border-white/25 text-white hover:bg-white hover:text-black hover:border-white transition-colors duration-200 cursor-pointer"
          >
            <Github size={18} aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Sticky Navigation */}
      <Navigation
        currentView={view}
        onChangeView={navigateToView}
        onPrefetchView={prefetchView}
      />

      {/* Floating Action Stack (collision-free across mobile, notch, and desktop) */}
      <div className="fixed right-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-6 md:right-6 z-50 flex flex-col gap-2 md:flex-row-reverse md:gap-3">
        {view !== "contact" && (
          <button
            type="button"
            onClick={() => navigateToView("contact")}
            onPointerEnter={() => prefetchView("contact")}
            onFocus={() => prefetchView("contact")}
            aria-label="Open AI Assistant Chat"
            className="w-11 h-11 md:w-13 md:h-13 flex items-center justify-center rounded-full bg-[#0a0015]/90 md:backdrop-blur-md border transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer animate-glow-cycle-chat"
          >
            <span className="fab-bob inline-flex">
              <MessageCircle size={20} aria-hidden="true" />
            </span>
          </button>
        )}

        <a
          href="https://xavi-003.github.io/mini_game/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Play Mini Games Arcade"
          className="w-11 h-11 md:w-13 md:h-13 flex items-center justify-center rounded-full bg-[#0a0015]/90 md:backdrop-blur-md border transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer animate-glow-cycle-game"
        >
          <span className="fab-wiggle inline-flex">
            <Gamepad2 size={20} aria-hidden="true" />
          </span>
        </a>
      </div>
    </div>
  );
}

export default App;
