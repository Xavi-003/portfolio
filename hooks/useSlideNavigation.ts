import { useEffect, useRef, useCallback } from "react";
import { ViewState } from "../types";

interface UseSlideNavigationOptions {
  currentView: ViewState;
  onNavigate: (view: ViewState, direction: number) => void;
  enabled?: boolean;
}

const VIEWS: ViewState[] = ["hero", "projects", "skills", "contact"];

/**
 * Checks whether an element or any of its scrollable parents can scroll in the requested direction.
 */
function canElementScroll(
  target: HTMLElement | null,
  direction: "up" | "down"
): boolean {
  let el = target;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollable =
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight;

    if (isScrollable) {
      if (
        direction === "down" &&
        el.scrollTop + el.clientHeight < el.scrollHeight - 8
      ) {
        return true;
      }
      if (direction === "up" && el.scrollTop > 8) {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

export function useSlideNavigation({
  currentView,
  onNavigate,
  enabled = true,
}: UseSlideNavigationOptions) {
  const isTransitioningRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const accumulatedDeltaRef = useRef<number>(0);
  const resetAccumulatorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const goToNextSlide = useCallback(() => {
    const currentIndex = VIEWS.indexOf(currentView);
    if (currentIndex < VIEWS.length - 1) {
      isTransitioningRef.current = true;
      onNavigate(VIEWS[currentIndex + 1], 1);
      setTimeout(() => {
        isTransitioningRef.current = false;
      }, 700);
    }
  }, [currentView, onNavigate]);

  const goToPrevSlide = useCallback(() => {
    const currentIndex = VIEWS.indexOf(currentView);
    if (currentIndex > 0) {
      isTransitioningRef.current = true;
      onNavigate(VIEWS[currentIndex - 1], -1);
      setTimeout(() => {
        isTransitioningRef.current = false;
      }, 700);
    }
  }, [currentView, onNavigate]);

  useEffect(() => {
    if (!enabled) return;

    // Check if an interactive modal or popup is currently open
    const isModalOpen = () => {
      return Boolean(
        document.querySelector('[role="dialog"]') ||
          document.querySelector(".fixed.inset-0.z-50")
      );
    };

    const handleWheel = (e: WheelEvent) => {
      if (isTransitioningRef.current || isModalOpen()) return;

      const target = e.target as HTMLElement | null;
      const direction = e.deltaY > 0 ? "down" : "up";

      // If user is inside an element that still has scroll room in this direction, let it scroll naturally
      if (canElementScroll(target, direction)) {
        accumulatedDeltaRef.current = 0;
        return;
      }

      // Accumulate delta for trackpads/mouse wheels
      accumulatedDeltaRef.current += e.deltaY;

      if (resetAccumulatorTimeoutRef.current) {
        clearTimeout(resetAccumulatorTimeoutRef.current);
      }
      resetAccumulatorTimeoutRef.current = setTimeout(() => {
        accumulatedDeltaRef.current = 0;
      }, 200);

      const THRESHOLD = 35;

      if (accumulatedDeltaRef.current >= THRESHOLD) {
        accumulatedDeltaRef.current = 0;
        goToNextSlide();
      } else if (accumulatedDeltaRef.current <= -THRESHOLD) {
        accumulatedDeltaRef.current = 0;
        goToPrevSlide();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (
        isTransitioningRef.current ||
        isModalOpen() ||
        touchStartYRef.current === null
      )
        return;
      if (e.changedTouches.length === 0) return;

      const touchEndY = e.changedTouches[0].clientY;
      const deltaY = touchStartYRef.current - touchEndY;
      touchStartYRef.current = null;

      const target = e.target as HTMLElement | null;
      const SWIPE_THRESHOLD = 45;

      if (deltaY > SWIPE_THRESHOLD) {
        // Swiped UP -> user wants to scroll DOWN
        if (!canElementScroll(target, "down")) {
          goToNextSlide();
        }
      } else if (deltaY < -SWIPE_THRESHOLD) {
        // Swiped DOWN -> user wants to scroll UP
        if (!canElementScroll(target, "up")) {
          goToPrevSlide();
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTransitioningRef.current || isModalOpen()) return;

      // Don't intercept if user is typing in an input or textarea
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goToNextSlide();
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goToPrevSlide();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
      if (resetAccumulatorTimeoutRef.current) {
        clearTimeout(resetAccumulatorTimeoutRef.current);
      }
    };
  }, [enabled, goToNextSlide, goToPrevSlide]);

  return { goToNextSlide, goToPrevSlide };
}
