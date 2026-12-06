import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Cover } from "@/components/editorial/cards";
import type { Card } from "@/lib/editorial/types";

const DELAY = 7000;
const MAX_SLIDES = 5;

export function LeadSlideshow({ cards }: { cards: Card[] }) {
  const slides = cards.slice(0, MAX_SLIDES);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [dx, setDx] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const moved = useRef(false);
  const total = slides.length;

  function go(next: number, d?: 1 | -1) {
    if (total < 2) return;
    setDir(d ?? (next > index ? 1 : -1));
    setIndex(((next % total) + total) % total);
  }

  if (total === 0) return null;
  const card = slides[index] ?? slides[0];

  function down(e: React.PointerEvent) {
    startX.current = e.clientX;
    moved.current = false;
    setPaused(true);
  }
  function move(e: React.PointerEvent) {
    if (startX.current === null) return;
    const d = e.clientX - startX.current;
    if (Math.abs(d) > 8) moved.current = true;
    setDx(d);
  }
  function up() {
    if (startX.current === null) return;
    const d = dx;
    startX.current = null;
    setDx(0);
    setPaused(false);
    if (d > 60) go(index - 1, -1);
    else if (d < -60) go(index + 1, 1);
  }

  return (
    <section
      className="lh"
      aria-roledescription="carousel"
      aria-label="Lead stories"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1, 1);
        if (e.key === "ArrowLeft") go(index - 1, -1);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
    >
      <div
        className="touch-pan-y select-none"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={() => startX.current !== null && up()}
        onClickCapture={(e) => {
          if (moved.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <article
          key={card.id}
          className={dir > 0 ? "fx-next" : "fx-prev"}
          style={dx !== 0 ? { transform: `translateX(${dx * 0.5}px)`, animation: "none" } : undefined}
        >
          <Link to="/article/$slug" params={{ slug: card.slug }} className="lh-frame" draggable={false}>
            <Cover card={card} eager />
            <div className="lh-text">
              <p className="lh-kicker">{card.categoryName}</p>
              <h2 className="lh-title">{card.title}</h2>
            </div>
          </Link>
        </article>
      </div>
      {total > 1 ? (
        <div className="lh-dots">
          {slides.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-current={i === index}
              aria-label={`Show story ${i + 1}: ${item.title}`}
              className="lh-hit"
              onClick={() => go(i)}
            >
              <span className={i === index ? "lh-dot on" : "lh-dot"}>
                {i === index ? (
                  <span
                    className="hero-dot-fill"
                    onAnimationEnd={() => go(index + 1, 1)}
                    style={{ animationDuration: DELAY + "ms", animationPlayState: paused ? "paused" : "running" }}
                  />
                ) : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
