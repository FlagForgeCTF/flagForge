import React from "react";

/** A paw print, coloured by the text colour. */
const Paw = ({ className = "", children }: { className?: string; children?: React.ReactNode }) => (
  <svg viewBox="0 0 100 92" className={className} fill="currentColor" aria-hidden="true">
    <ellipse cx="50" cy="66" rx="27" ry="23" />
    <ellipse cx="17" cy="42" rx="10" ry="14" transform="rotate(-22 17 42)" />
    <ellipse cx="38" cy="22" rx="10.5" ry="15" transform="rotate(-6 38 22)" />
    <ellipse cx="62" cy="22" rx="10.5" ry="15" transform="rotate(6 62 22)" />
    <ellipse cx="83" cy="42" rx="10" ry="14" transform="rotate(22 83 42)" />
    {children}
  </svg>
);

export default Paw;
