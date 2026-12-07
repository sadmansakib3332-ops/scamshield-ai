import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={barRef} className="spector-scroll-progress" aria-hidden="true" />;
}

export function SpectorCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    if (typeof window.matchMedia === "function" && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let raf = 0;
    let mounted = true;

    const tick = () => {
      if (!mounted) return;
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);
      const target = e.target as Element | null;
      const interactive = target?.closest(
        "a, button, input, textarea, select, [data-cursor], [role='button']",
      );
      setActive(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      mounted = false;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`spector-cursor-ring ${visible ? "is-visible" : ""} ${active ? "is-active" : ""}`}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`spector-cursor-dot ${visible ? "is-visible" : ""}`}
      />
    </>
  );
}

export function RevealBlock({
  children,
  className = "",
  stagger = 0,
  immediate = false,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(
    () => immediate || typeof IntersectionObserver === "undefined" || prefersReducedMotion(),
  );

  useEffect(() => {
    if (shown) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      className={className}
      data-reveal={shown ? "visible" : ""}
      style={{ "--stagger-index": stagger } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function KineticText({ text }: { text: string }) {
  return (
    <span className="kinetic-label">
      <span>{text}</span>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

export function MarqueeStrip({ items }: { items: string[] }) {
  return (
    <div className="spector-marquee" aria-label="Capabilities ticker">
      <div className="spector-marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="spector-marquee-group" aria-hidden={dup === 1 || undefined}>
            {items.map((item) => (
              <span key={`${dup}-${item}`} className="inline-flex items-center gap-[12px]">
                <span className="spector-marquee-dot" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CountUp({
  value,
  suffix = "",
  durationMs = 650,
}: {
  value: number;
  suffix?: string;
  durationMs?: number;
}) {
  const target = Math.round(value);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) {
      setDisplay(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * target));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return (
    <>
      {display.toLocaleString()}
      {suffix}
    </>
  );
}
