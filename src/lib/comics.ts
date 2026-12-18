/**
 * Lettered comic chapters. Each chapter has its own cover, numbered pages,
 * and (unless hasTitle is false) a title page, all stored under public/comics/chNN/.
 * To add a chapter: export its images into public/comics/chNN/ with the same
 * file names and add an entry below.
 */

export const COMIC_WIDTHS = [600, 864] as const;
export const COMIC_PAGE_WIDTH = 864;
export const COMIC_PAGE_HEIGHT = 1152;

export type ComicLeafKind = "cover" | "title" | "page";

export interface ComicLeaf {
  kind: ComicLeafKind;
  /** File stem inside the chapter folder, e.g. "cover", "title", "p01". */
  stem: string;
  /** Short label read aloud and shown in the page counter. */
  label: string;
  alt: string;
}

export interface ComicChapter {
  number: number;
  /** Spoken form used on the title page, e.g. "Chapter One". */
  heading: string;
  /** Chapter name, e.g. "How It Started". */
  name: string;
  folder: string;
  leaves: ComicLeaf[];
}

interface ComicChapterSource {
  number: number;
  heading: string;
  name: string;
  pageCount: number;
  coverAlt: string;
  /** Defaults to true. Set false for a chapter without a title page. */
  hasTitle?: boolean;
}

const SOURCES: ComicChapterSource[] = [
  {
    number: 1,
    heading: "Chapter One",
    name: "How It Started",
    pageCount: 20,
    coverAlt:
      "Chapter 1 cover. Rayne, in a long black coat with silver braids, stands before burning iron gates while Heaven's spirit floats above, under the glowing title Demonic Cortex.",
  },
  {
    number: 2,
    heading: "Chapter Two",
    name: "The Book of Lies",
    pageCount: 20,
    coverAlt:
      "Chapter 2 cover. Under the glowing title Demonic Cortex, Rayne sits at a desk in a dark guest room lit by a single candle, tears on her cheeks, one green eye and one blue, her long silver-grey box braids gleaming like chains and a small silver cylinder locket with a dark red gem at her neck. She holds up a cream envelope sealed with dark red wax over an open journal filled with sketches of creatures. Behind her, Heaven lies in bed hugging her patched teddy bear, her eyes open and solid black. Candle shadows of chains and grasping hands crawl up the wall.",
  },
  {
    number: 3,
    heading: "Chapter Three",
    name: "Help in the Darkness",
    pageCount: 20,
    coverAlt:
      "Chapter 3 cover. Under the glowing title Demonic Cortex, Rayne in a long black coat holds Heaven, wrapped in a blanket with her patched teddy bear, in the fog outside a funeral parlor. A tall man in a wide-brim hat stands as a silhouette in the lit doorway, and a glossy black Firebird hearse with a glowing coffin emblem waits beside them.",
  },
  {
    number: 4,
    heading: "Chapter Four",
    name: "The Pleasure of Knowing",
    pageCount: 21,
    coverAlt:
      "Chapter 4 cover. Under the glowing title Demonic Cortex, Duke stands in the rain in a black shirt and long black coat, his blue eyes glowing under a plain wide-brim hat. Rayne, her silver-grey box braids gleaming like chains, leans into him under his arm. Lightning strikes behind an old farmhouse, and the black Firebird hearse with its glowing coffin emblem waits beside them.",
  },
  {
    number: 5,
    heading: "Chapter Five",
    name: "Key Ingredients",
    pageCount: 34,
    coverAlt:
      "Chapter 5 cover. Under the glowing title Demonic Cortex and a full moon, Rayne, her silver-grey box braids gleaming like chains, holds up a small silver locket on a chain while Duke grins behind her in a black shirt and coat, his blue eyes glowing under his wide-brim hat. A ribbon of blue light winds around them through a frame of deadly ingredients: oleander flowers, a golden poison frog, monarch butterflies, a cassowary, scarab beetles, red berries and copper nuggets. An old barn stands in the background.",
  },
  {
    number: 6,
    heading: "Chapter Six",
    name: "The Scenic Route",
    pageCount: 35,
    coverAlt:
      "Chapter 6 cover. Rayne and Duke ride in the glossy black Firebird hearse, its glowing coffin emblem on the nose, bursting out of a flaming coffin-shaped portal. Rayne sits on the left and Duke grins behind the wheel on the right, his blue eyes glowing under his wide-brim hat. Around them swirl deadly ingredients: oleander flowers, a golden poison frog, a black widow spider, a jellyfish, monarch butterflies and dark berries. Pink oleander blooms line the dark road beneath the car.",
  },
  {
    number: 7,
    heading: "Chapter Seven",
    name: "Where We're Going",
    pageCount: 35,
    coverAlt:
      "Chapter 7 cover. The glossy black Firebird hearse, frosted white and crackling with blue lightning, roars out of a flaming coffin-shaped portal at dusk, its glowing coffin emblem on the nose. Rayne smiles from the passenger seat on the left and Duke grins behind the wheel on the right, his blue eyes glowing under his wide-brim hat. Two trails of fire burn behind them as the car races down a wet country road.",
  },
  {
    number: 8,
    heading: "Chapter Eight",
    name: "Home Fires",
    pageCount: 34,
    coverAlt:
      "Chapter 8 cover. Under a blood-red moon, Duke sits on the steps of an old farmhouse porch, big and muscular in a plain wide-brim hat, black shirt and long black coat, his blue eyes glowing. Rayne leans against him on the step below, her long silver-grey box braids falling over her coat, one green eye and one blue, a small silver cylinder locket on a chain at her neck. Fireflies drift over the dark farmyard, a barn glows behind them and a lantern burns beside them.",
  },
  {
    number: 9,
    heading: "Chapter Nine",
    name: "Blood Prices",
    pageCount: 51,
    coverAlt:
      "Chapter 9 cover. Under the glowing title Demonic Cortex, Rayne stands in front with her long silver-grey box braids, one green eye and one blue, a small silver cylinder locket at her neck, holding up a glowing green vial. Duke looms behind her in his wide-brim hat and black coat, his blue eyes glowing. On the left a rainy neon city rises in the dark; on the right glowing orange pentagram sigils burn on the wall of a domed stone chamber. Vials, pills and a syringe lie scattered at the bottom.",
  },
  {
    number: 10,
    heading: "Chapter Ten",
    name: "Six Deadly Souls",
    pageCount: 47,
    coverAlt:
      "Chapter 10 cover. Under the glowing title Demonic Cortex, Rayne stands in a dark coat with her long silver-grey box braids, one green eye and one blue, a small silver cylinder locket at her neck, and dark crow-wing armor on her chest. A crowned crow perches above her head as a murder of crows fills the night sky.",
  },
  {
    number: 11,
    heading: "Chapter Eleven",
    name: "The Forever Night",
    pageCount: 37,
    coverAlt:
      "Chapter 11 cover. Under the glowing title Demonic Cortex, Rayne and Duke stand with the glossy black Type K hearse before the towering Hell Gate under a burning red sky. Rayne is on the left in a dark coat, her long silver-grey box braids falling over dark crow-wing armor on her chest, one green eye and one blue. Duke stands beside her in a plain wide-brim hat and long black coat, his blue eyes glowing.",
  },
  {
    number: 12,
    heading: "Chapter Twelve",
    name: "The Hell Train",
    pageCount: 45,
    coverAlt:
      "Chapter 12 cover. Under the glowing title Demonic Cortex, a huge black gothic locomotive with spires, horned demon faces, and glowing red runes on its cars roars straight out of a swirling ring of fire and purple smoke, riding burning rails across a dark rocky wasteland.",
  },
  {
    number: 13,
    heading: "Chapter Thirteen",
    name: "Pale Moon Rising",
    pageCount: 45,
    coverAlt:
      "Chapter 13 cover. Under the glowing title Demonic Cortex, Rayne stands in a moonlit forest in her new armor: a black crow-feather top with a crow head at the chest, an open grey-brown wolf-fur vest with big iron spikes, spiked fur bracers, fur capri pants, and her long navy coat. She has long silver-grey box braids, one green eye and one blue. Behind her a huge grey-black werewolf howls at the full moon, broken chains hanging from his wrists, while black crows circle overhead.",
  },
  {
    number: 14,
    heading: "Chapter Fourteen",
    name: "Blood Transfusion",
    pageCount: 45,
    coverAlt:
      "Chapter 14 cover. Under the glowing title Demonic Cortex, Rayne sits on the steps of an old farmhouse porch at night in a grey zip-up hoodie over a black sports bra and dark pants, her long silver-grey box braids falling over her shoulders, one green eye and one blue, hands in her pockets. Duke sits close behind her in a wide-brim hat and long black coat, his blue eyes glowing. A small brown bat hangs from a porch beam. A full moon lights the yard, and in the distance a dark hunched figure with glowing red eyes stands near a barn.",
  },
  {
    number: 15,
    heading: "Chapter Fifteen",
    name: "Witches Brew",
    pageCount: 58,
    coverAlt:
      "Chapter 15 cover. Under the glowing title Demonic Cortex, a tall dark stone tower stands under a full moon, a purple window at the top showing a glowing hand print. Around the base, a pack of black cracked-stone hounds with glowing red cracks and red eyes crouch on jagged ground.",
  },
  {
    number: 16,
    heading: "Chapter Sixteen",
    name: "Mirror, Mirror",
    pageCount: 42,
    coverAlt:
      "Chapter 16 cover. Under the glowing title Demonic Cortex, Rayne stands in a stone hall in dark armor and a fur-collared coat, her long silver-grey box braids falling over her shoulders, one green eye and one blue. She holds a cracked emerald-shard helm with chain mail in one hand and a pair of crescent daggers joined by a dark-iron chain, each with a spiked ring guard and a red gem. Behind her, a hooded figure looms in purple smoke, one blue eye and one green glowing from the dark hood.",
  },
  {
    number: 17,
    heading: "Chapter Seventeen",
    name: "Petrified Dead",
    pageCount: 43,
    coverAlt:
      "Chapter 17 cover. Under the glowing title Demonic Cortex, Rayne fills the frame in a foggy graveyard at night, lamp posts and leaning tombstones behind her. She wears a black chain-mail mask with a crown of curved horns and broken emerald shards, one real eye showing and a jagged emerald crystal over the other, her long silver-grey box braids falling past a fur collar. She holds up a pair of crescent daggers with red gems, joined by a dark-iron chain.",
  },
  {
    number: 18,
    heading: "Chapter Eighteen",
    name: "Curse of the Spelling Bee",
    pageCount: 40,
    coverAlt:
      "Chapter 18 cover. Under the glowing title Demonic Cortex, Rayne sits in a candlelit crypt in a black chain-mail mask with a crown of curved horns and broken emerald shards, her long silver-grey box braids falling over a fur-collared coat. She holds an open iron-banded chest in her bone-white skeletal hands, and inside it a black-amber honeycomb hive glows with green and gold light. A small fuzzy yellow-and-black bee with green eyes, yellow emo hair and a curved horn hovers beside her, holding a stinger quill.",
  },
  {
    number: 19,
    heading: "Chapter Nineteen",
    name: "13 Demons",
    pageCount: 70,
    coverAlt:
      "Chapter 19 cover. Under the glowing title Demonic Cortex, Rayne stands on black rocks in a lake of fire, a burning sword over her shoulder and her chained crescent daggers at her hip. She wears a black chain-mail mask with a crown of green shards, purple gems and curved horns, her long silver-grey box braids falling over a fur-collared coat and a long dark cape. All around her, horned demons, armored warriors, winged shapes, huge spiders and shadowy beasts rise out of the flames under a red sky.",
  },
  {
    number: 20,
    heading: "Chapter Twenty",
    name: "Bad Hair Day",
    pageCount: 42,
    coverAlt:
      "Chapter 20 cover. Under the glowing title Demonic Cortex, Rayne stands inside the Antichrist comedy club, lit by a pink neon devil face and green stained-glass windows. She wears a black chain-mail mask with a crown of curved horns and green shards and a long dark fur-collared coat, her long silver-grey box braids gleaming like chains. In one clawed skeletal hand she raises a big tangled clump of pale grey ghoul hair, and beside her a red-haired woman holds a small pug.",
  },
  {
    number: 21,
    heading: "Chapter Twenty-One",
    name: "Satan",
    pageCount: 88,
    coverAlt:
      "Chapter 21 cover. Under the glowing title Demonic Cortex, Rayne stands as the horned queen of hell on rocky ground, a long sword in one clawed hand, her long silver-grey box braids flowing like chains and long ragged translucent wings spread behind her dark armor set with red gems. Around her prowl snarling grey werewolves, a giant yellow-and-black killer bee hovers beside her, and black crows fill a blood-red sky above a dark gothic castle. The Book One finale.",
  },
];

function buildChapter(source: ComicChapterSource): ComicChapter {
  const folder = `/comics/ch${String(source.number).padStart(2, "0")}`;
  const leaves: ComicLeaf[] = [
    { kind: "cover", stem: "cover", label: "Cover", alt: source.coverAlt },
  ];
  if (source.hasTitle !== false) {
    leaves.push({
      kind: "title",
      stem: "title",
      label: "Title page",
      alt: `Title page. Demonic Cortex. ${source.heading}: ${source.name}.`,
    });
  }
  for (let page = 1; page <= source.pageCount; page += 1) {
    leaves.push({
      kind: "page",
      stem: `p${String(page).padStart(2, "0")}`,
      label: `Page ${page} of ${source.pageCount}`,
      alt: `${source.heading}, page ${page} of ${source.pageCount}.`,
    });
  }
  return { number: source.number, heading: source.heading, name: source.name, folder, leaves };
}

const CHAPTERS = new Map(SOURCES.map((source) => [source.number, buildChapter(source)]));

export function getComicChapter(number: number): ComicChapter | null {
  return CHAPTERS.get(number) ?? null;
}

export function listComicChapters(): ComicChapter[] {
  return [...CHAPTERS.values()];
}

export function leafSrc(chapter: ComicChapter, leaf: ComicLeaf, width: number = COMIC_PAGE_WIDTH): string {
  return `${chapter.folder}/${leaf.stem}-${width}.webp`;
}

export function leafSrcSet(chapter: ComicChapter, leaf: ComicLeaf): string {
  return COMIC_WIDTHS.map((width) => `${leafSrc(chapter, leaf, width)} ${width}w`).join(", ");
}

/** Keeps a requested leaf index inside the book. */
export function clampLeaf(chapter: ComicChapter, index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.min(chapter.leaves.length - 1, Math.max(0, Math.trunc(index)));
}

/** Reads "#page-7" (page 7 of the story) or "#cover" / "#title" from a URL hash. */
export function leafFromHash(chapter: ComicChapter, hash: string): number | null {
  const value = hash.replace(/^#/, "").toLowerCase();
  if (value === "cover" || value === "title") {
    const index = chapter.leaves.findIndex((leaf) => leaf.kind === value);
    return index >= 0 ? index : null;
  }
  const match = /^page-(\d{1,3})$/.exec(value);
  if (!match) return null;
  const index = chapter.leaves.findIndex((leaf) => leaf.stem === `p${match[1].padStart(2, "0")}`);
  return index >= 0 ? index : null;
}

export function hashForLeaf(chapter: ComicChapter, index: number): string {
  const leaf = chapter.leaves[clampLeaf(chapter, index)];
  if (leaf.kind !== "page") return `#${leaf.kind}`;
  return `#page-${Number(leaf.stem.slice(1))}`;
}
