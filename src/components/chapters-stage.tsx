"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { boardChapters, FREE_STATUS, SOON_STATUS, type BoardArt, type BoardChapter } from "@/lib/chapter-board";
import { CHAPTER_COUNT } from "@/lib/catalog";

import styles from "./chapters-stage.module.css";

const CHAPTERS = boardChapters();

/** Card centers on the desktop path, measured from the approved mockup. */
const SPOTS: { x: number; y: number; size: "lead" | "cover" | "soon" }[] = [
  { x: 8.9, y: 55.8, size: "lead" },
  { x: 16.6, y: 60.1, size: "cover" },
  { x: 23.8, y: 66.4, size: "cover" },
  { x: 31.7, y: 70.0, size: "cover" },
  { x: 39.6, y: 71.9, size: "cover" },
  { x: 47.7, y: 71.9, size: "cover" },
  { x: 55.9, y: 71.9, size: "cover" },
  { x: 63.6, y: 69.6, size: "cover" },
  { x: 71.4, y: 65.0, size: "cover" },
  { x: 77.6, y: 55.5, size: "cover" },
  { x: 83.3, y: 45.5, size: "cover" },
  { x: 88.2, y: 34.1, size: "soon" },
  { x: 93.6, y: 29.8, size: "soon" },
];

const PATH_D = smoothPath(withTails(SPOTS));

const OPEN_SIZES = "(max-width: 52rem) 86vw, 24rem";
const PATH_SIZES = "11rem";
const PHONE_SIZES = "48vw";

interface Origin {
  cx: number;
  cy: number;
  w: number;
}

export function ChaptersStage() {
  const headingId = useId();
  const soonTitleId = useId();
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState(true);
  const [opened, setOpened] = useState<number | null>(null);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [soon, setSoon] = useState<number | null>(null);
  const [live, setLive] = useState("");
  const indexRef = useRef(0);
  const originRef = useRef<Origin | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const moved = useRef(false);
  const pointer = useRef<{ id: number; x: number } | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLHeadingElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const soonBackRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpened(null);
    setSoon(null);
    setPhase("closed");
    const node = returnTo.current;
    returnTo.current = null;
    window.requestAnimationFrame(() => node?.focus());
  }, []);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const phone = phoneRef.current;
    if (!scroller) return;
    const measure = () => {
      const card = scroller.querySelector<HTMLElement>("[data-phone-card]");
      if (!card || card.offsetWidth < 2) return;
      scroller.style.setProperty("--card-w", `${card.offsetWidth}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    if (phone) observer.observe(phone);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (opened == null) return;
    const cover = coverRef.current;
    const title = titleRef.current;
    const caption = captionRef.current;
    const back = backRef.current;
    if (!cover || !title || !caption || !back) return;
    let alive = true;
    const animations = playOpen(cover, title, caption, back, originRef.current);
    const onFinish = () => {
      if (alive) setPhase("open");
    };
    animations[0]?.addEventListener("finish", onFinish);
    return () => {
      alive = false;
      animations[0]?.removeEventListener("finish", onFinish);
      animations.forEach((animation) => animation.cancel());
    };
  }, [opened]);

  useEffect(() => {
    if (opened != null) backRef.current?.focus();
  }, [opened]);

  useEffect(() => {
    if (soon != null) soonBackRef.current?.focus();
  }, [soon]);

  useEffect(() => {
    if (opened == null && soon == null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, soon, close]);

  function rememberFocus() {
    if (document.activeElement instanceof HTMLElement) returnTo.current = document.activeElement;
  }

  function openChapter(number: number, source?: HTMLElement | null) {
    const chapter = CHAPTERS.find((item) => item.number === number);
    if (!chapter) return;
    rememberFocus();
    if (!chapter.readHref || !chapter.name) {
      setOpened(null);
      setPhase("closed");
      setSoon(number);
      setLive(`Chapter ${number} is coming soon.`);
      return;
    }
    const el = source ?? visibleCard(number);
    if (el) {
      const box = el.getBoundingClientRect();
      originRef.current = { cx: box.left + box.width / 2, cy: box.top + box.height / 2, w: box.width };
    } else {
      originRef.current = null;
    }
    setSoon(null);
    setPhase("opening");
    setOpened(number);
    setLive(`Opened chapter ${number}, ${chapter.name}. Tap to read, or go back.`);
  }

  function onDeckScroll() {
    const scroller = scrollerRef.current;
    if (!scroller || scroller.clientWidth < 2) return;
    const next = nearestIndex(scroller);
    if (next === indexRef.current) return;
    indexRef.current = next;
    setIndex(next);
    setHint(false);
    setLive(spoken(CHAPTERS[next]));
  }

  function jump(next: number) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const clamped = Math.min(CHAPTER_COUNT - 1, Math.max(0, next));
    scrollToIndex(scroller, clamped, prefersReducedMotion() ? "auto" : "smooth");
  }

  function onPhoneKeyDown(event: React.KeyboardEvent) {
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
      jump(CHAPTER_COUNT - 1);
    }
  }

  function onPointerDown(event: React.PointerEvent) {
    moved.current = false;
    pointer.current = { id: event.pointerId, x: event.clientX };
  }

  function onPointerMove(event: React.PointerEvent) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    if (Math.abs(event.clientX - start.x) > 10) moved.current = true;
  }

  function onPointerUp(event: React.PointerEvent) {
    if (pointer.current?.id === event.pointerId) pointer.current = null;
    window.setTimeout(() => {
      moved.current = false;
    }, 350);
  }

  function onPhoneCardClick(event: React.MouseEvent<HTMLButtonElement>, number: number) {
    if (moved.current) {
      moved.current = false;
      event.preventDefault();
      return;
    }
    const scroller = scrollerRef.current;
    if (scroller && !isCentered(scroller, event.currentTarget)) {
      scrollToIndex(scroller, number - 1, prefersReducedMotion() ? "auto" : "smooth");
      return;
    }
    openChapter(number, event.currentTarget);
  }

  function onPathKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const cards = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-chapter-card]")];
    const current = cards.findIndex((card) => card === document.activeElement);
    if (current < 0) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      cards[Math.min(cards.length - 1, current + 1)]?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      cards[Math.max(0, current - 1)]?.focus();
    }
  }

  const openedChapter = opened == null ? null : CHAPTERS.find((chapter) => chapter.number === opened) ?? null;
  const openChapterData = openedChapter?.readHref && openedChapter.name ? openedChapter : null;
  const soonChapter = soon == null ? null : CHAPTERS.find((chapter) => chapter.number === soon) ?? null;
  const modal = openChapterData != null || soonChapter != null;
  const first = CHAPTERS[0];

  return (
    <section
      className={styles.layer}
      aria-label="Chapters"
      data-phase={phase}
      data-chapter-open={phase === "open" ? "" : undefined}
      data-soon={soonChapter ? "" : undefined}
    >
      <div className={styles.rest} inert={modal ? true : undefined}>
        <div className={styles.panel}>
          <h2 id={headingId}>Chapters</h2>
          <p className={styles.status}>{FREE_STATUS}</p>
          <p className={styles.status}>{SOON_STATUS}</p>
          {first?.name ? (
            <button type="button" className={styles.start} onClick={() => openChapter(first.number)}>
              <span className={styles.startLabel}>Start here: </span>
              <span className={styles.startName}>
                Chapter {first.number} · {first.name}
              </span>
            </button>
          ) : null}
          <p className={styles.hint} hidden={!hint}>
            Swipe to flip
          </p>
        </div>

        <div className={styles.path} onKeyDown={onPathKeyDown}>
          <svg className={styles.glow} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className={styles.bloom} d={PATH_D} />
            <path className={styles.mid} d={PATH_D} />
            <path className={styles.core} d={PATH_D} />
          </svg>
          {CHAPTERS.map((chapter, spotIndex) => {
            const spot = SPOTS[spotIndex];
            if (!spot) return null;
            return (
              <button
                key={chapter.number}
                type="button"
                className={styles.card}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                data-size={spot.size}
                data-chapter-card={chapter.number}
                data-lifted={opened === chapter.number ? "" : undefined}
                aria-label={cardLabel(chapter, spot.size === "lead")}
                onClick={(event) => openChapter(chapter.number, event.currentTarget)}
              >
                <span className={styles.badge}>{chapter.number}</span>
                <span className={styles.frame}>
                  {chapter.cover ? (
                    <Art art={chapter.cover} sizes={PATH_SIZES} eager={chapter.number === 1} />
                  ) : (
                    <span className={styles.soonFace}>
                      <span className={styles.soonNum}>{chapter.number}</span>
                      <span className={styles.soonWords}>Coming soon</span>
                    </span>
                  )}
                </span>
                {spot.size === "lead" ? <span className={styles.tap}>Tap to open</span> : null}
              </button>
            );
          })}
        </div>

        <div className={styles.phone} ref={phoneRef} onKeyDown={onPhoneKeyDown}>
          <div
            className={styles.scroller}
            ref={scrollerRef}
            onScroll={onDeckScroll}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              pointer.current = null;
            }}
          >
            {CHAPTERS.map((chapter) => (
              <button
                key={chapter.number}
                type="button"
                className={styles.phoneCard}
                data-phone-card=""
                data-chapter-card={chapter.number}
                data-current={index === chapter.number - 1 ? "" : undefined}
                data-lifted={opened === chapter.number ? "" : undefined}
                aria-current={index === chapter.number - 1 ? "true" : undefined}
                aria-label={cardLabel(chapter, true)}
                onClick={(event) => onPhoneCardClick(event, chapter.number)}
              >
                <span className={styles.frame}>
                  {chapter.cover ? (
                    <Art art={chapter.cover} sizes={PHONE_SIZES} eager={chapter.number <= 2} />
                  ) : (
                    <span className={styles.soonFace}>
                      <span className={styles.soonNum}>{chapter.number}</span>
                      <span className={styles.soonWords}>Coming soon</span>
                    </span>
                  )}
                  {chapter.name ? (
                    <>
                      <span className={styles.freeFlag}>Free</span>
                      <span className={styles.badge}>{chapter.number}</span>
                      <span className={styles.foot}>
                        <span className={styles.footTitle}>
                          {chapter.number} {chapter.name}
                        </span>
                        <span className={styles.footFree}>Free</span>
                      </span>
                    </>
                  ) : null}
                </span>
              </button>
            ))}
          </div>
          <div className={styles.dots} role="group" aria-label="Choose a chapter">
            {CHAPTERS.map((chapter, dotIndex) => (
              <button
                key={chapter.number}
                type="button"
                className={styles.dot}
                data-soon={chapter.readHref ? undefined : ""}
                aria-current={index === dotIndex ? "true" : undefined}
                aria-label={cardLabel(chapter, false)}
                onClick={() => jump(dotIndex)}
              >
                {chapter.number}
              </button>
            ))}
          </div>
        </div>
      </div>

      {modal ? <div className={styles.scrim} aria-hidden="true" /> : null}

      {openChapterData?.readHref && openChapterData.cover && openChapterData.title ? (
        <div className={styles.opener}>
          <button ref={backRef} type="button" className={styles.back} onClick={close}>
            <span aria-hidden="true">‹ </span>
            Back
          </button>
          <Link
            className={styles.spread}
            href={openChapterData.readHref}
            aria-label={`Read chapter ${openChapterData.number}, ${openChapterData.name}`}
          >
            <span className={`${styles.page} ${styles.pageCover}`} ref={coverRef}>
              <Art art={openChapterData.cover} sizes={OPEN_SIZES} eager />
            </span>
            <h2 className={styles.caption} ref={captionRef}>
              <span className={styles.namePill}>
                Chapter {openChapterData.number} · {openChapterData.name}
              </span>
              <span className={styles.readLine}>Tap to read</span>
            </h2>
            <span className={`${styles.page} ${styles.pageTitle}`} ref={titleRef}>
              <Art art={openChapterData.title} sizes={OPEN_SIZES} eager />
            </span>
          </Link>
        </div>
      ) : null}

      {soonChapter ? (
        <div className={styles.soonNote} role="dialog" aria-modal="false" aria-labelledby={soonTitleId}>
          <h2 id={soonTitleId}>Chapter {soonChapter.number}</h2>
          <p>Coming soon.</p>
          <button ref={soonBackRef} type="button" className={`${styles.back} ${styles.soonBack}`} onClick={close}>
            <span aria-hidden="true">‹ </span>
            Back
          </button>
        </div>
      ) : null}

      <p className="visually-hidden" aria-live="polite">
        {live}
      </p>
    </section>
  );
}

function Art({ art, sizes, eager = false }: { art: BoardArt; sizes: string; eager?: boolean }) {
  return (
    // Plain img: the comic files are already sized WebP, same as the reader.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={art.src}
      srcSet={art.srcSet}
      sizes={sizes}
      alt=""
      width={864}
      height={1152}
      draggable={false}
      decoding="async"
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
    />
  );
}

function cardLabel(chapter: BoardChapter, invite: boolean): string {
  if (!chapter.name || !chapter.readHref) return `Chapter ${chapter.number}. Coming soon.`;
  const open = invite ? " Tap to open." : "";
  return `Chapter ${chapter.number}, ${chapter.name}. Free.${open}`;
}

function spoken(chapter: BoardChapter | undefined): string {
  if (!chapter) return "";
  if (!chapter.name) return `Chapter ${chapter.number}. Coming soon.`;
  return `Chapter ${chapter.number}, ${chapter.name}.`;
}

function visibleCard(number: number): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(`[data-chapter-card="${number}"]`);
  for (const node of nodes) {
    const box = node.getBoundingClientRect();
    if (box.width > 2 && box.height > 2) return node;
  }
  return null;
}

function nearestIndex(scroller: HTMLElement): number {
  const cards = [...scroller.querySelectorAll<HTMLElement>("[data-phone-card]")];
  const box = scroller.getBoundingClientRect();
  const mid = box.left + box.width / 2;
  let best = 0;
  let bestDist = Number.POSITIVE_INFINITY;
  cards.forEach((card, cardIndex) => {
    const cardBox = card.getBoundingClientRect();
    const dist = Math.abs(cardBox.left + cardBox.width / 2 - mid);
    if (dist < bestDist) {
      best = cardIndex;
      bestDist = dist;
    }
  });
  return best;
}

function isCentered(scroller: HTMLElement, card: HTMLElement): boolean {
  const box = scroller.getBoundingClientRect();
  const cardBox = card.getBoundingClientRect();
  const delta = cardBox.left + cardBox.width / 2 - (box.left + box.width / 2);
  return Math.abs(delta) < Math.max(28, cardBox.width * 0.22);
}

function scrollToIndex(scroller: HTMLElement, index: number, behavior: ScrollBehavior) {
  const card = scroller.querySelectorAll<HTMLElement>("[data-phone-card]")[index];
  if (!card) return;
  const box = scroller.getBoundingClientRect();
  const cardBox = card.getBoundingClientRect();
  const delta = cardBox.left + cardBox.width / 2 - (box.left + box.width / 2);
  scroller.scrollTo({ left: scroller.scrollLeft + delta, behavior });
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function playOpen(
  cover: HTMLElement,
  title: HTMLElement,
  caption: HTMLElement,
  back: HTMLElement,
  origin: Origin | null,
): Animation[] {
  const reduce = prefersReducedMotion();
  const duration = reduce ? 280 : 920;
  const easing = "cubic-bezier(0.22, 0.7, 0.2, 1)";
  const coverShift = reduce ? null : shiftOf(cover, origin);
  const titleShift = reduce ? null : shiftOf(title, origin);
  const coverFrames: Keyframe[] = coverShift
    ? [
        {
          transform: `translate3d(${coverShift.dx}px, ${coverShift.dy}px, 0) scale(${coverShift.scale}) rotateY(0deg)`,
        },
        {
          transform: `translate3d(${coverShift.dx * 0.34}px, ${coverShift.dy * 0.2}px, 40px) scale(${coverShift.scale + (1 - coverShift.scale) * 0.8}) rotateY(-24deg)`,
          offset: 0.46,
        },
        { transform: "translate3d(0, 0, 0) scale(1) rotateY(0deg)" },
      ]
    : [
        { opacity: 0, transform: "scale(0.96)" },
        { opacity: 1, transform: "none" },
      ];
  const titleFrames: Keyframe[] = titleShift
    ? [
        {
          opacity: 0,
          transform: `translate3d(${titleShift.dx}px, ${titleShift.dy}px, 0) scale(${titleShift.scale}) rotateY(78deg)`,
        },
        {
          opacity: 1,
          transform: `translate3d(${titleShift.dx * 0.4}px, ${titleShift.dy * 0.24}px, 0) scale(${Math.min(1, titleShift.scale + 0.5)}) rotateY(18deg)`,
          offset: 0.42,
        },
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1) rotateY(0deg)" },
      ]
    : [
        { opacity: 0, transform: "scale(0.98)" },
        { opacity: 1, transform: "none" },
      ];
  const captionFrames: Keyframe[] = reduce
    ? [
        { opacity: 0 },
        { opacity: 1 },
      ]
    : [
        { opacity: 0 },
        { opacity: 0, offset: 0.3 },
        { opacity: 1, offset: 0.55 },
        { opacity: 1 },
      ];
  const backFrames: Keyframe[] = reduce
    ? [
        { opacity: 1 },
        { opacity: 1 },
      ]
    : [
        { opacity: 0 },
        { opacity: 0, offset: 0.58 },
        { opacity: 1 },
      ];
  return [
    cover.animate(coverFrames, { duration, easing, fill: "both" }),
    title.animate(titleFrames, { duration, easing, fill: "both" }),
    caption.animate(captionFrames, { duration, easing, fill: "both" }),
    back.animate(backFrames, { duration, easing, fill: "both" }),
  ];
}

function shiftOf(element: HTMLElement, origin: Origin | null): { dx: number; dy: number; scale: number } | null {
  if (!origin) return null;
  const box = element.getBoundingClientRect();
  if (box.width < 2) return null;
  const scale = origin.w / box.width;
  if (!Number.isFinite(scale) || scale <= 0 || scale > 8) return null;
  return {
    dx: origin.cx - (box.left + box.width / 2),
    dy: origin.cy - (box.top + box.height / 2),
    scale,
  };
}

function withTails(spots: { x: number; y: number }[]): { x: number; y: number }[] {
  const first = spots[0];
  const second = spots[1];
  const last = spots[spots.length - 1];
  const prev = spots[spots.length - 2];
  if (!first || !second || !last || !prev) return spots;
  return [
    { x: first.x - (second.x - first.x) * 0.45, y: first.y - (second.y - first.y) * 0.45 },
    ...spots,
    { x: last.x + (last.x - prev.x) * 0.55, y: last.y + (last.y - prev.y) * 0.35 },
  ];
}

function smoothPath(points: { x: number; y: number }[]): string {
  const first = points[0];
  if (!first) return "";
  let path = `M ${first.x.toFixed(2)} ${first.y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    if (!p0 || !p1 || !p2 || !p3) continue;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}
