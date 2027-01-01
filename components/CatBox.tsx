"use client";
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { createCat, type Cat } from "@/lib/cat";

/** A box with the ASCII cat behind its children. Text inside an element with class "cat-words" stays readable. */
const CatBox = forwardRef<Cat, { className?: string; mood?: "angry" | "happy"; children?: React.ReactNode }>(({ className = "", mood, children }, ref) => {
  const box = useRef<HTMLDivElement>(null);
  const cat = useRef<Cat | null>(null);

  useEffect(() => {
    cat.current = createCat(box.current!);
    return () => cat.current?.destroy();
  }, []);

  useEffect(() => {
    if (mood) cat.current?.mood(mood);
  }, [mood]);

  // Calls go to whatever cat is there; without WebGL2 they do nothing
  useImperativeHandle(ref, () => ({
    look: (...a) => cat.current?.look(...a),
    read: (...a) => cat.current?.read(...a),
    mood: (...a) => cat.current?.mood(...a),
    ring: (...a) => cat.current?.ring(...a),
    destroy: () => cat.current?.destroy(),
  }), []);

  return (
    <div
      ref={box}
      className={`relative overflow-hidden ${className}`}
      onPointerDown={(e) => {
        if (!(e.target as Element).closest(".cat-words")) cat.current?.ring(e.clientX, e.clientY);
      }}
    >
      {children}
    </div>
  );
});
CatBox.displayName = "CatBox";

export default CatBox;
