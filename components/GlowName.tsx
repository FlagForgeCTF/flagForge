"use client";

import React, { useRef } from "react";

// textLength keeps the name the same width before the webfont arrives
const name = { x: -7, y: 86, fontSize: 115, fontWeight: 800, textLength: 571 };

/** The name in outline across the footer, lit where the pointer is. On touch screens the light drifts by itself. */
export default function GlowName() {
  const light = useRef<HTMLDivElement>(null);

  return (
    <div
      aria-hidden="true"
      className="glow-name"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        light.current!.style.transform = `translate(${e.clientX - box.left - box.width / 2}px, ${e.clientY - box.top - box.height / 2}px)`;
      }}
    >
      <svg viewBox="0 0 560 115" className="glow-name-lit">
        <defs>
          <linearGradient id="glow-name-ink">
            <stop offset="0" stopColor="#ff5b49" />
            <stop offset="0.5" stopColor="#feb201" />
            <stop offset="1" stopColor="#ffc93c" />
          </linearGradient>
          {/* Keeps only the outer half of each stroke: the font's letters overlap themselves inside */}
          <mask id="glow-name-outside" maskUnits="userSpaceOnUse" x="-20" y="-20" width="600" height="152">
            <rect x="-20" y="-20" width="600" height="152" fill="#fff" />
            <text {...name} fill="#000">FlagForge</text>
          </mask>
        </defs>
        <text {...name} fill="url(#glow-name-ink)" fillOpacity="0.5">FlagForge</text>
        <g mask="url(#glow-name-outside)">
          <text {...name} fill="none" stroke="url(#glow-name-ink)" strokeWidth="2">FlagForge</text>
        </g>
      </svg>
      <div className="glow-name-room">
        <div ref={light} className="glow-name-light" />
      </div>
      <svg viewBox="0 0 560 115" className="relative block w-full overflow-visible">
        <g mask="url(#glow-name-outside)">
          <text {...name} fill="none" stroke="rgb(211 216 218 / 0.35)" strokeWidth="1.2">FlagForge</text>
        </g>
      </svg>
    </div>
  );
}
