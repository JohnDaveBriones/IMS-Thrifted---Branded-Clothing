"use client";

import { useRef, useState, useCallback } from "react";

export function ImageViewer({ src, alt }: { src: string; alt: string }) {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  const clamp = (v: number) => Math.min(Math.max(v, 0.5), 4);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setScale((s) => clamp(s + (e.deltaY < 0 ? 0.25 : -0.25)));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    last.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    setPos({ x: e.clientX - last.current.x, y: e.clientY - last.current.y });
  };

  const onPointerUp = () => {
    dragging.current = false;
  };

  const reset = () => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  };

  return (
    <div className="space-y-2">
      <div
        className="relative overflow-hidden rounded-xl border border-line bg-panel/40"
        style={{ height: 320, cursor: scale > 1 ? "grab" : "zoom-in" }}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            transformOrigin: "center center",
            transition: dragging.current ? "none" : "transform 0.15s ease",
            userSelect: "none",
          }}
          className="absolute inset-0 m-auto h-full w-full object-contain"
        />
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setScale((s) => clamp(s - 0.25))}
          className="btn-ghost px-3 py-1.5 text-[11.5px]"
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          type="button"
          onClick={() => setScale((s) => clamp(s + 0.25))}
          className="btn-ghost px-3 py-1.5 text-[11.5px]"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          onClick={reset}
          className="btn-ghost px-3 py-1.5 text-[11.5px]"
        >
          Reset
        </button>
        <span className="text-[11px] text-muted">{Math.round(scale * 100)}%</span>
      </div>
    </div>
  );
}