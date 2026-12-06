"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { boardChapters, type BoardArt, type BoardChapter } from "@/lib/chapter-board";

import styles from "./chapters-stage.module.css";

const CHAPTERS = boardChapters();

const OPEN_SIZES = "(max-width: 52rem) 86vw, 24rem";
const PHONE_SIZES = "(min-width: 52.01rem) 30rem, 48vw";

interface Origin {
  cx: number;
  cy: number;
  w: number;
}

export function ChaptersStage() {
  const soonTitleId = useId();
  const [index, setIndex] = useState(0);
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
    if (!cover || !caption || !back) return;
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
    setLive(spoken(CHAPTERS[next]));
  }

  function jump(next: number) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const clamped = Math.min(CHAPTERS.length - 1, Math.max(0, next));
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
      jump(CHAPTERS.length - 1);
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

  const openedChapter = opened == null ? null : CHAPTERS.find((chapter) => chapter.number === opened) ?? null;
  const openChapterData = openedChapter?.readHref && openedChapter.name ? openedChapter : null;
  const soonChapter = soon == null ? null : CHAPTERS.find((chapter) => chapter.number === soon) ?? null;
  const modal = openChapterData != null || soonChapter != null;

  return (
    <section
      className={styles.layer}
      aria-label="Chapters"
      data-phase={phase}
      data-chapter-open={phase === "open" ? "" : undefined}
      data-soon={soonChapter ? "" : undefined}
    >
      <div className={styles.rest} inert={modal ? true : undefined}>
        <div className={styles.phone} ref={phoneRef} onKeyDown={onPhoneKeyDown}>
          <div className={styles.deckRow}>
            <button
              type="button"
              className={styles.arrow}
              data-side="prev"
              aria-label="Previous chapter"
              disabled={index === 0}
              onClick={() => jump(indexRef.current - 1)}
            >
              <span aria-hidden="true">‹</span>
            </button>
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
            <button
              type="button"
              className={styles.arrow}
              data-side="next"
              aria-label="Next chapter"
              disabled={index === CHAPTERS.length - 1}
              onClick={() => jump(indexRef.current + 1)}
            >
              <span aria-hidden="true">›</span>
            </button>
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

      {openChapterData?.readHref && openChapterData.cover ? (
        <div className={styles.opener}>
          <button ref={backRef} type="button" className={styles.back} onClick={close}>
            <span aria-hidden="true">‹ </span>
            Back
          </button>
          <Link
            className={styles.spread}
            data-cover-only={openChapterData.title ? undefined : ""}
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
            {openChapterData.title ? (
              <span className={`${styles.page} ${styles.pageTitle}`} ref={titleRef}>
                <Art art={openChapterData.title} sizes={OPEN_SIZES} eager />
              </span>
            ) : null}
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
  title: HTMLElement | null,
  caption: HTMLElement,
  back: HTMLElement,
  origin: Origin | null,
): Animation[] {
  const reduce = prefersReducedMotion();
  const duration = reduce ? 280 : 920;
  const easing = "cubic-bezier(0.22, 0.7, 0.2, 1)";
  const coverShift = reduce ? null : shiftOf(cover, origin);
  const titleShift = !title || reduce ? null : shiftOf(title, origin);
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
  const animations = [
    cover.animate(coverFrames, { duration, easing, fill: "both" }),
    caption.animate(captionFrames, { duration, easing, fill: "both" }),
    back.animate(backFrames, { duration, easing, fill: "both" }),
  ];
  if (title) {
    animations.splice(1, 0, title.animate(titleFrames, { duration, easing, fill: "both" }));
  }
  return animations;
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
