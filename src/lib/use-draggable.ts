import { useCallback, useEffect, useRef, useState } from "react";

type Pos = { x: number; y: number };
const MARGIN = 8;

function clamp(pos: Pos, el: HTMLElement | null): Pos {
  const w = el?.offsetWidth ?? 300;
  const h = el?.offsetHeight ?? 200;
  return {
    x: Math.min(Math.max(MARGIN, pos.x), window.innerWidth - w - MARGIN),
    y: Math.min(Math.max(MARGIN, pos.y), window.innerHeight - h - MARGIN),
  };
}

/**
 * Lets a floating panel be dragged by a handle (mouse, touch or pen) or nudged with the
 * arrow keys. Until it's moved, `pos` is null and the panel keeps its normal place; once
 * moved it's fixed at `pos`, kept on screen, and remembered under `storageKey`.
 */
export function useDraggable(storageKey: string) {
  const ref = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (saved && typeof saved.x === "number" && typeof saved.y === "number")
        setPos(clamp(saved, ref.current));
    } catch {
      /* no saved position */
    }
  }, [storageKey]);

  // Keep it on screen when the window shrinks or rotates.
  useEffect(() => {
    if (!pos) return;
    const onResize = () => setPos((p) => (p ? clamp(p, ref.current) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [pos]);

  const save = useCallback(
    (p: Pos | null) => {
      try {
        if (p) localStorage.setItem(storageKey, JSON.stringify(p));
        else localStorage.removeItem(storageKey);
      } catch {
        /* private mode */
      }
    },
    [storageKey],
  );

  const handleProps = {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      if (e.button !== 0) return;
      const rect = ref.current?.getBoundingClientRect();
      if (!rect) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top };
      setPos({ x: rect.left, y: rect.top });
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      if (drag.current?.id !== e.pointerId) return;
      setPos(
        clamp({ x: e.clientX - drag.current.dx, y: e.clientY - drag.current.dy }, ref.current),
      );
    },
    onPointerUp(e: React.PointerEvent<HTMLElement>) {
      if (drag.current?.id !== e.pointerId) return;
      drag.current = null;
      setPos((p) => {
        save(p);
        return p;
      });
    },
    onKeyDown(e: React.KeyboardEvent<HTMLElement>) {
      const step = e.shiftKey ? 60 : 20;
      const move = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }[e.key];
      if (!move) return;
      e.preventDefault();
      const rect = ref.current?.getBoundingClientRect();
      if (!rect) return;
      const next = clamp({ x: rect.left + move[0], y: rect.top + move[1] }, ref.current);
      setPos(next);
      save(next);
    },
    onDoubleClick() {
      setPos(null);
      save(null);
    },
  };

  return { ref, pos, handleProps };
}
