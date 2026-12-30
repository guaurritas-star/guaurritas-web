"use client";

import { useRef, useState, type ReactNode } from "react";
import { withBasePath } from "@/lib/base-path";
import { antojoPetcakes } from "@/lib/petcake-antojo";

export default function PetcakeAntojoGallery({
  priceLabel,
  onChoose,
}: {
  priceLabel: ReactNode;
  onChoose: (title: string) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const total = antojoPetcakes.length;

  const go = (index: number) => {
    const node = track.current;
    if (!node) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = Math.max(0, Math.min(total - 1, index));
    node.scrollTo({ left: next * node.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <section className="petcake-antojo" aria-roledescription="carrusel" aria-label="Antójate un petcake">
      <div className="petcake-antojo-head">
        <h3>Antójate un petcake</h3>
        <span aria-live="polite">{current + 1} / {total}</span>
      </div>
      <div className="petcake-antojo-stage">
        <div
          ref={track}
          className="petcake-antojo-track"
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget;
            if (clientWidth) setCurrent(Math.round(scrollLeft / clientWidth));
          }}
        >
          {antojoPetcakes.map((cake) => (
            <article key={cake.image} className="petcake-antojo-slide">
              <div className="petcake-antojo-media" data-photo={cake.photo ? "true" : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={withBasePath(cake.image)} alt={cake.alt} loading="lazy" style={{ objectPosition: cake.focus }} />
              </div>
              <div className="petcake-antojo-info">
                <h4>{cake.title}</h4>
                <div className="petcake-antojo-price">Petcakes {priceLabel}</div>
                <button type="button" onClick={() => onChoose(cake.title)}>Quiero uno así</button>
              </div>
            </article>
          ))}
        </div>
        <button type="button" className="petcake-antojo-arrow" data-side="left" onClick={() => go(current - 1)} disabled={current === 0} aria-label="Pastel anterior">‹</button>
        <button type="button" className="petcake-antojo-arrow" data-side="right" onClick={() => go(current + 1)} disabled={current === total - 1} aria-label="Pastel siguiente">›</button>
      </div>
      <div className="petcake-antojo-thumbs">
        {antojoPetcakes.map((cake, index) => (
          <button key={cake.image} type="button" onClick={() => go(index)} aria-current={index === current ? "true" : undefined} aria-label={`Ver ${cake.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBasePath(cake.image)} alt="" loading="lazy" style={{ objectPosition: cake.focus }} />
          </button>
        ))}
      </div>
    </section>
  );
}
