import { useEffect, useRef } from "react";

// Simple circle cursor with difference blend; grows smoothly over interactive elements.
export function CometCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current;
    if (!el) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("custom-cursor-active");
    const target = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
    let scale = 1, wantScale = 1, visible = false, raf = 0;
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX; target.y = e.clientY;
      if (!visible) { visible = true; pos.x = target.x; pos.y = target.y; el.style.opacity = "1"; }
      const t = e.target as Element | null;
      wantScale = t?.closest("a, button, [role='button'], input, textarea, select, label, .shop-viewport") ? 2.6 : 1;
    };
    const onLeave = () => { visible = false; el.style.opacity = "0"; };
    const tick = () => {
      pos.x += (target.x - pos.x) * (reducedMotion ? 1 : 0.2);
      pos.y += (target.y - pos.y) * (reducedMotion ? 1 : 0.2);
      scale += (wantScale - scale) * (reducedMotion ? 1 : 0.15);
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("blur", onLeave);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-custom-cursor
      className="custom-cursor pointer-events-none fixed left-0 top-0 z-[9999] h-5 w-5 rounded-full opacity-0 mix-blend-difference transition-opacity duration-300"
    />
  );
}
