import { listChapters, type ChapterAccess } from "./catalog";
import { getComicChapter, leafSrc, leafSrcSet, type ComicChapter, type ComicLeaf } from "./comics";

/** Shown on the chapters page. Kept in one place so the page cannot drift. */
export const FREE_STATUS = "Chapters 1 through 11 are free to read.";
export const SOON_STATUS = "Chapters 12 and 13 are coming soon.";

export interface BoardArt {
  src: string;
  srcSet: string;
  alt: string;
}

export interface BoardChapter {
  number: number;
  access: ChapterAccess;
  /** Published name. Empty for chapters that are not out yet. */
  name: string | null;
  heading: string | null;
  cover: BoardArt | null;
  title: BoardArt | null;
  /** Reader URL. Null when this chapter must not open. */
  readHref: string | null;
}

/**
 * Chapters for the path and the phone deck.
 * Free chapters use the real cover, title page, and name.
 * Later chapters stay blank: no invented title and no invented art.
 */
export function boardChapters(): BoardChapter[] {
  return listChapters().map((chapter) => {
    const comic = chapter.access === "free" ? getComicChapter(chapter.number) : null;
    const cover = comic?.leaves.find((leaf) => leaf.kind === "cover") ?? null;
    const title = comic?.leaves.find((leaf) => leaf.kind === "title") ?? null;
    if (!comic || !cover || !title) {
      return {
        number: chapter.number,
        access: chapter.access,
        name: null,
        heading: null,
        cover: null,
        title: null,
        readHref: null,
      };
    }
    return {
      number: chapter.number,
      access: chapter.access,
      name: comic.name,
      heading: comic.heading,
      cover: art(comic, cover),
      title: art(comic, title),
      readHref: `/read/${chapter.number}`,
    };
  });
}

function art(comic: ComicChapter, leaf: ComicLeaf): BoardArt {
  return {
    src: leafSrc(comic, leaf),
    srcSet: leafSrcSet(comic, leaf),
    alt: leaf.alt,
  };
}
