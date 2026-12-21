import React, { useEffect, useRef } from 'react';

const CustomCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const labelPillRef = useRef<HTMLDivElement>(null);

  const isTouchDevice = useRef(
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  );

  useEffect(() => {
    if (isTouchDevice.current) return;

    // Enable custom cursor styles dynamically on successful mount
    document.documentElement.classList.add('custom-cursor-active');

    let isVisible = false;
    let isHovering = false;
    let hoveredTag = '';
    let latestX = -100;
    let latestY = -100;
    let rafId: number | null = null;

    const flushPosition = () => {
      rafId = null;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${latestX - 12}px, ${latestY - 12}px, 0)`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${latestX + 20}px, ${latestY + 20}px, 0)`;
      }
      if (!isVisible) {
        isVisible = true;
        if (cursorRef.current) {
          cursorRef.current.style.opacity = '1';
        }
      }
    };

    const moveMouse = (e: PointerEvent | MouseEvent) => {
      if (e.clientX === 0 && e.clientY === 0) return;

      latestX = e.clientX;
      latestY = e.clientY;

      // Coalesce high-polling-rate mouse events to one DOM update per vsync frame
      if (rafId === null) {
        rafId = requestAnimationFrame(flushPosition);
      }
    };

    const mouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target || !target.tagName) return;

      const tagName = target.tagName.toLowerCase();
      const closestLink = tagName === 'a' ? target : target.closest('a');
      const closestButton = tagName === 'button' ? target : target.closest('button');

      const nextHovering =
        closestLink !== null ||
        closestButton !== null ||
        target.getAttribute('role') === 'button';

      if (isHovering !== nextHovering) {
        isHovering = nextHovering;
        if (cursorDotRef.current) {
          cursorDotRef.current.style.transform = nextHovering ? 'scale(2.5)' : 'scale(1)';
        }
      }

      // Determine label tag on boundary changes without React re-renders
      let tagLabel = '';
      if (closestLink) tagLabel = '<Link />';
      else if (closestButton) tagLabel = '<Button />';
      else if (tagName === 'input' || tagName === 'textarea') tagLabel = '<Input />';
      else if (tagName === 'img') tagLabel = '<Img />';
      else if (tagName === 'p' || tagName === 'span' || tagName.startsWith('h')) tagLabel = `<${tagName} />`;

      if (hoveredTag !== tagLabel) {
        hoveredTag = tagLabel;
        if (labelPillRef.current) {
          labelPillRef.current.textContent = tagLabel;
          labelPillRef.current.style.opacity = tagLabel ? '1' : '0';
          labelPillRef.current.style.transform = tagLabel ? 'scale(1)' : 'scale(0.85)';
        }
      }
    };

    const mouseLeave = () => {
      if (isVisible) {
        isVisible = false;
        if (cursorRef.current) {
          cursorRef.current.style.opacity = '0';
        }
      }
      if (hoveredTag) {
        hoveredTag = '';
        if (labelPillRef.current) {
          labelPillRef.current.style.opacity = '0';
          labelPillRef.current.style.transform = 'scale(0.85)';
        }
      }
    };

    document.addEventListener('pointermove', moveMouse, { passive: true });
    document.addEventListener('mouseover', mouseOver, { passive: true });
    document.addEventListener('mouseleave', mouseLeave, { passive: true });

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      document.removeEventListener('pointermove', moveMouse);
      document.removeEventListener('mouseover', mouseOver);
      document.removeEventListener('mouseleave', mouseLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  if (isTouchDevice.current) {
    return null;
  }

  return (
    <>
      {/* Outer Cursor Wrapper - GPU-composited transform updated once per frame */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 w-6 h-6 pointer-events-none z-[9999]"
        style={{
          willChange: 'transform',
          transform: 'translate3d(-100px, -100px, 0)',
          opacity: 0,
          transition: 'opacity 0.2s ease-out',
        }}
      >
        <div
          ref={cursorDotRef}
          className="w-full h-full bg-white rounded-full"
          style={{
            willChange: 'transform',
            transform: 'scale(1)',
            transition: 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </div>

      {/* Label Wrapper - No backdrop-blur to avoid GPU readback on every mouse frame */}
      <div
        ref={labelRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{
          willChange: 'transform',
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      >
        <div
          ref={labelPillRef}
          className="px-2 py-1 bg-[#0a0015]/85 rounded text-[10px] font-mono text-white whitespace-nowrap border border-white/20"
          style={{
            willChange: 'transform, opacity',
            opacity: 0,
            transform: 'scale(0.85)',
            transition: 'opacity 0.12s ease-out, transform 0.12s ease-out',
          }}
        />
      </div>
    </>
  );
};

export default CustomCursor;