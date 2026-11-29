"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { characters, publicArtPath } from "@/lib/characters";

import styles from "./characters-stage.module.css";

const PEOPLE = characters.flatMap((character) => {
  const image = publicArtPath(character.image);
  if (!image) return [];
  return [{ ...character, image }];
});

export function CharactersStage() {
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(true);
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState("");
  const [dragging, setDragging] = useState(false);
  const indexRef = useRef(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ id: number; x: number; left: number; type: string; moved: boolean } | null>(null);
  const movedRef = useRef(false);
  const announced = useRef(false);

  const measure = useCallback(() => {
    const scroller = scrollerRef.current;
    const layer = layerRef.current;
    if (!scroller || !layer) return;
    const nav = document.querySelector<HTMLElement>(".home-nav");
    if (nav) {
      const layerBox = layer.getBoundingClientRect();
      const navBox = nav.getBoundingClientRect();
      const reserve = Math.max(0, layerBox.bottom - navBox.top + 8);
      layer.style.paddingBottom = `${reserve}px`;
    }
    const height = scroller.clientHeight;
    const width = scroller.clientWidth;
    if (height < 2 || width < 2) return;
    const peek = readPx(scroller, "--peek");
    const cardW = Math.max(96, Math.min(Math.floor(height * 0.75), Math.floor(width - peek * 2 - 10)));
    const pad = Math.max(0, (width - cardW) / 2);
    const gap = Math.max(8, pad - peek);
    scroller.style.setProperty("--card-w", `${cardW}px`);
    scroller.style.setProperty("--pad", `${pad}px`);
    scroller.style.setProperty("--gap", `${gap}px`);
    if (!dragRef.current) {
      scrollToIndex(scroller, indexRef.current, "auto");
    }
    setReady(true);
  }, []);

  useLayoutEffect(() => {
    measure();
    const layer = layerRef.current;
    const nav = document.querySelector<HTMLElement>(".home-nav");
    const observer = new ResizeObserver(() => measure());
    if (layer) observer.observe(layer);
    if (nav) observer.observe(nav);
    window.addEventListener("resize", measure);
    const fonts = document.fonts;
    fonts?.ready.then(() => measure()).catch(() => undefined);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const jump = useCallback((next: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const clamped = Math.min(PEOPLE.length - 1, Math.max(0, next));
    const behavior = prefersReducedMotion() ? "auto" : "smooth";
    const moving = scrollToIndex(scroller, clamped, behavior);
    // Already centered: scrollTo is a no-op, so scroll/scrollend never fire.
    if (!moving) {
      setSettled(true);
      return;
    }
    if (behavior === "smooth") setSettled(false);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    function onScrollEnd() {
      const el = scrollerRef.current;
      if (!el) return;
      const next = nearestIndex(el);
      const card = el.querySelectorAll<HTMLElement>("[data-card]")[next];
      const close = card ? Math.abs(centerDelta(el, card)) < Math.max(14, card.offsetWidth * 0.08) : false;
      if (!close) return;
      if (next !== indexRef.current) {
        indexRef.current = next;
        setIndex(next);
      }
      setSettled(true);
    }
    scroller.addEventListener("scrollend", onScrollEnd);
    return () => scroller.removeEventListener("scrollend", onScrollEnd);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        jump(indexRef.current + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        jump(indexRef.current - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        jump(0);
      } else if (event.key === "End") {
        event.preventDefault();
        jump(PEOPLE.length - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jump]);

  useEffect(() => {
    if (!settled) return;
    const person = PEOPLE[index];
    if (!person) return;
    if (!announced.current) {
      announced.current = true;
      return;
    }
    setLive(`${person.name}. ${person.role}`);
  }, [settled, index]);

  function onScroll() {
    const scroller = scrollerRef.current;
    if (!scroller || scroller.clientWidth < 2) return;
    const next = nearestIndex(scroller);
    const card = scroller.querySelectorAll<HTMLElement>("[data-card]")[next];
    const close = card ? Math.abs(centerDelta(scroller, card)) < Math.max(14, card.offsetWidth * 0.08) : false;
    setSettled(close);
    if (next !== indexRef.current) {
      indexRef.current = next;
      setIndex(next);
    }
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    movedRef.current = false;
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      left: scroller.scrollLeft,
      type: event.pointerType,
      moved: false,
    };
    if (event.pointerType !== "touch") {
      scroller.setPointerCapture(event.pointerId);
      scroller.style.scrollSnapType = "none";
      setDragging(true);
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || !scroller || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 8) {
      drag.moved = true;
      movedRef.current = true;
    }
    if (drag.type === "touch") return;
    scroller.scrollLeft = drag.left - dx;
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    if (!scroller || drag.type === "touch") return;
    scroller.style.scrollSnapType = "";
    setDragging(false);
    if (drag.moved) {
      const next = nearestIndex(scroller);
      const behavior = prefersReducedMotion() ? "auto" : "smooth";
      const moving = scrollToIndex(scroller, next, behavior);
      if (!moving) setSettled(true);
      else if (behavior === "smooth") setSettled(false);
    }
  }

  function onCardClick(cardIndex: number) {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    if (cardIndex === indexRef.current) return;
    jump(cardIndex);
  }

  const person = PEOPLE[index] ?? PEOPLE[0];

  return (
    <section
      ref={layerRef}
      className={styles.layer}
      aria-label="Characters"
      data-ready={ready ? "" : undefined}
      data-index={index}
      data-settled={settled ? "" : undefined}
    >
      <div
        ref={scrollerRef}
        className={styles.scroller}
        data-dragging={dragging ? "" : undefined}
        tabIndex={0}
        aria-label="Character portraits"
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {PEOPLE.map((character, cardIndex) => (
          <article
            key={character.id}
            className={styles.card}
            data-card=""
            data-character={character.id}
            aria-current={index === cardIndex ? "true" : undefined}
            onClick={() => onCardClick(cardIndex)}
          >
            <figure className={styles.frame}>
              {/* Local painted portraits, already 3:4. Same pattern as the chapter covers. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={character.image}
                alt=""
                width={864}
                height={1152}
                draggable={false}
                decoding="async"
                fetchPriority={cardIndex === 0 ? "high" : "auto"}
              />
              <span className={styles.badge} aria-hidden="true">
                {cardIndex + 1}
              </span>
              <figcaption className={styles.pill}>{character.name}</figcaption>
            </figure>
          </article>
        ))}
      </div>

      {person ? (
        <p className={styles.role} data-hidden={settled ? undefined : ""}>
          <RoleLine role={person.role} />
        </p>
      ) : null}

      <div className={styles.dots} role="group" aria-label="Choose a character">
        {PEOPLE.map((character, dotIndex) => (
          <button
            key={character.id}
            type="button"
            className={styles.dot}
            aria-current={index === dotIndex ? "true" : undefined}
            aria-label={`${dotIndex + 1}. ${character.name}`}
            onClick={() => jump(dotIndex)}
          >
            {dotIndex + 1}
          </button>
        ))}
      </div>

      <p className="visually-hidden" aria-live="polite">
        {live}
      </p>
    </section>
  );
}

function RoleLine({ role }: { role: string }) {
  if (role === "Rayne's husband. He was not who he seemed.") {
    return (
      <>
        Rayne&apos;s husband. He was not who he
        <br className={styles.phoneBreak} /> seemed.
      </>
    );
  }
  if (role === "Guides Rayne toward the soul key and the demonic cortex.") {
    return (
      <>
        Guides Rayne toward the soul key and
        <br className={styles.phoneBreak} /> the demonic cortex.
      </>
    );
  }
  return role;
}

function readPx(element: HTMLElement, name: string): number {
  const raw = getComputedStyle(element).getPropertyValue(name).trim();
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return 28;
  if (raw.endsWith("rem")) {
    const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    return value * (Number.isFinite(root) ? root : 16);
  }
  if (raw.endsWith("vw")) return (value / 100) * window.innerWidth;
  if (raw.endsWith("vh") || raw.endsWith("svh") || raw.endsWith("dvh")) return (value / 100) * window.innerHeight;
  return value;
}

function centerDelta(scroller: HTMLElement, card: HTMLElement): number {
  const box = scroller.getBoundingClientRect();
  const cardBox = card.getBoundingClientRect();
  return cardBox.left + cardBox.width / 2 - (box.left + box.width / 2);
}

function nearestIndex(scroller: HTMLElement): number {
  const cards = [...scroller.querySelectorAll<HTMLElement>("[data-card]")];
  let best = 0;
  let bestDist = Number.POSITIVE_INFINITY;
  cards.forEach((card, cardIndex) => {
    const dist = Math.abs(centerDelta(scroller, card));
    if (dist < bestDist) {
      best = cardIndex;
      bestDist = dist;
    }
  });
  return best;
}

function scrollToIndex(scroller: HTMLElement, index: number, behavior: ScrollBehavior): boolean {
  const card = scroller.querySelectorAll<HTMLElement>("[data-card]")[index];
  if (!card) return false;
  const delta = centerDelta(scroller, card);
  if (Math.abs(delta) < 1) return false;
  scroller.scrollTo({ left: scroller.scrollLeft + delta, behavior });
  return true;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
