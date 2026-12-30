"use client";

import { useRef } from "react";
import { withBasePath } from "@/lib/base-path";
import { antojoPetcakes } from "@/lib/petcake-antojo";

/** Fotos de celebraciones con el mismo formato que el carrusel de opiniones. */
export default function PetcakeAntojoGallery({ onChoose }: { onChoose: (title: string) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>(".community-card");
    element.scrollBy({ left: direction * ((card?.offsetWidth ?? element.clientWidth) + 16), behavior: "instant" });
  };

  return (
    <div className="community-carousel community-carousel--fotos" role="region" aria-roledescription="carrusel" aria-label="Fotos de celebraciones">
      <div className="community-controls">
        <span>Desliza para ver más fotos</span>
        <button type="button" aria-label="Fotos anteriores" onClick={() => move(-1)}>←</button>
        <button type="button" aria-label="Fotos siguientes" onClick={() => move(1)}>→</button>
      </div>
      <div className="community-track" ref={track} tabIndex={0} aria-label="Fotos; usa las flechas del teclado o desliza">
        {antojoPetcakes.map((cake) => (
          <article key={cake.image} className="community-card">
            <div className="community-card-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={withBasePath(cake.image)} alt={cake.alt} loading="lazy" style={{ objectPosition: cake.focus }} />
            </div>
            <button type="button" className="community-read-review" aria-label={`Quiero un petcake como el de «${cake.title}»`} onClick={() => onChoose(cake.title)}>
              Quiero uno así
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
