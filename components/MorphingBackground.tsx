import React from "react";
import { ViewState } from "../types";

interface MorphingBackgroundProps {
  view: ViewState;
}

const MorphingBackground: React.FC<MorphingBackgroundProps> = ({ view }) => {
  return (
    <div
      data-view={view}
      aria-hidden="true"
      className="morph-bg fixed inset-0 -z-10 overflow-hidden pointer-events-none flex items-center justify-center bg-[#05010a]"
    >
      {/* Static Noise Texture (desktop only to avoid mobile SVG turbulence raster cost) */}
      <div
        className="hidden md:block absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Pure radial gradient blobs transitioned via CSS transforms/opacity */}
      <div
        className="morph-blob morph-blob-1 absolute w-[80vw] h-[80vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(88, 28, 135, 0.55) 0%, rgba(88, 28, 135, 0.15) 45%, transparent 70%)",
        }}
      />
      <div
        className="morph-blob morph-blob-2 absolute w-[60vw] h-[60vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(112, 26, 117, 0.45) 0%, rgba(112, 26, 117, 0.12) 45%, transparent 70%)",
        }}
      />
      <div
        className="morph-blob morph-blob-3 absolute w-[55vw] h-[55vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(91, 33, 182, 0.4) 0%, rgba(91, 33, 182, 0.1) 45%, transparent 70%)",
        }}
      />
    </div>
  );
};

export default MorphingBackground;
