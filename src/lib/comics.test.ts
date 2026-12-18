import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import { clampLeaf, COMIC_WIDTHS, getComicChapter, hashForLeaf, leafFromHash, leafSrc, listComicChapters } from "./comics";

describe("comic chapters", () => {
  it("opens chapter 1 on its cover, then its title page, then 20 pages", () => {
    const chapter = getComicChapter(1);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 22);
    assert.equal(chapter.leaves[0]?.kind, "cover");
    assert.equal(chapter.leaves[1]?.kind, "title");
    assert.equal(chapter.leaves[2]?.stem, "p01");
    assert.equal(chapter.leaves[21]?.stem, "p20");
    assert.equal(chapter.name, "How It Started");
  });

  it("has every image file on disk", () => {
    for (const chapter of listComicChapters()) {
      for (const leaf of chapter.leaves) {
        for (const width of COMIC_WIDTHS) {
          const file = path.join(process.cwd(), "public", leafSrc(chapter, leaf, width));
          assert.ok(existsSync(file), `missing ${file}`);
        }
      }
    }
  });

  it("maps URL hashes to leaves and back", () => {
    const chapter = getComicChapter(1)!;
    assert.equal(leafFromHash(chapter, "#cover"), 0);
    assert.equal(leafFromHash(chapter, "#title"), 1);
    assert.equal(leafFromHash(chapter, "#page-1"), 2);
    assert.equal(leafFromHash(chapter, "#page-20"), 21);
    assert.equal(leafFromHash(chapter, "#page-21"), null);
    assert.equal(hashForLeaf(chapter, 7), "#page-6");
    assert.equal(clampLeaf(chapter, 99), 21);
    assert.equal(clampLeaf(chapter, -3), 0);
  });

  it("opens chapter 2, The Book of Lies, the same way", () => {
    const chapter = getComicChapter(2);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 22);
    assert.equal(chapter.heading, "Chapter Two");
    assert.equal(chapter.name, "The Book of Lies");
    assert.equal(chapter.folder, "/comics/ch02");
    assert.equal(chapter.leaves[0]?.kind, "cover");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Two: The Book of Lies.");
    assert.equal(chapter.leaves[21]?.stem, "p20");
  });

  it("opens chapter 3, Help in the Darkness, the same way", () => {
    const chapter = getComicChapter(3);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 22);
    assert.equal(chapter.heading, "Chapter Three");
    assert.equal(chapter.name, "Help in the Darkness");
    assert.equal(chapter.folder, "/comics/ch03");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Three: Help in the Darkness.");
    assert.equal(chapter.leaves[21]?.stem, "p20");
  });

  it("opens chapter 4, The Pleasure of Knowing, with 21 pages", () => {
    const chapter = getComicChapter(4);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 23);
    assert.equal(chapter.heading, "Chapter Four");
    assert.equal(chapter.name, "The Pleasure of Knowing");
    assert.equal(chapter.folder, "/comics/ch04");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Four: The Pleasure of Knowing.");
    assert.equal(chapter.leaves[22]?.stem, "p21");
  });

  it("opens chapter 5, Key Ingredients, with 34 pages", () => {
    const chapter = getComicChapter(5);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 36);
    assert.equal(chapter.heading, "Chapter Five");
    assert.equal(chapter.name, "Key Ingredients");
    assert.equal(chapter.folder, "/comics/ch05");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Five: Key Ingredients.");
    assert.equal(chapter.leaves[35]?.stem, "p34");
  });

  it("opens chapter 6, The Scenic Route, with 35 pages", () => {
    const chapter = getComicChapter(6);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 37);
    assert.equal(chapter.heading, "Chapter Six");
    assert.equal(chapter.name, "The Scenic Route");
    assert.equal(chapter.folder, "/comics/ch06");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Six: The Scenic Route.");
    assert.equal(chapter.leaves[36]?.stem, "p35");
  });

  it("opens chapter 7, Where We're Going, with 35 pages", () => {
    const chapter = getComicChapter(7);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 37);
    assert.equal(chapter.heading, "Chapter Seven");
    assert.equal(chapter.name, "Where We're Going");
    assert.equal(chapter.folder, "/comics/ch07");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Seven: Where We're Going.");
    assert.equal(chapter.leaves[36]?.stem, "p35");
  });

  it("opens chapter 8, Home Fires, with 34 pages", () => {
    const chapter = getComicChapter(8);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 36);
    assert.equal(chapter.heading, "Chapter Eight");
    assert.equal(chapter.name, "Home Fires");
    assert.equal(chapter.folder, "/comics/ch08");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Eight: Home Fires.");
    assert.equal(chapter.leaves[35]?.stem, "p34");
  });

  it("opens chapter 9, Blood Prices, with 51 pages", () => {
    const chapter = getComicChapter(9);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 53);
    assert.equal(chapter.heading, "Chapter Nine");
    assert.equal(chapter.name, "Blood Prices");
    assert.equal(chapter.folder, "/comics/ch09");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Nine: Blood Prices.");
    assert.equal(chapter.leaves[52]?.stem, "p51");
  });

  it("opens chapter 10, Six Deadly Souls, with 47 pages", () => {
    const chapter = getComicChapter(10);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 49);
    assert.equal(chapter.heading, "Chapter Ten");
    assert.equal(chapter.name, "Six Deadly Souls");
    assert.equal(chapter.folder, "/comics/ch10");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Ten: Six Deadly Souls.");
    assert.equal(chapter.leaves[48]?.stem, "p47");
  });

  it("opens chapter 11, The Forever Night, with 37 pages", () => {
    const chapter = getComicChapter(11);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 39);
    assert.equal(chapter.heading, "Chapter Eleven");
    assert.equal(chapter.name, "The Forever Night");
    assert.equal(chapter.folder, "/comics/ch11");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Eleven: The Forever Night.");
    assert.equal(chapter.leaves[38]?.stem, "p37");
  });

  it("opens chapter 12, The Hell Train, with 45 pages", () => {
    const chapter = getComicChapter(12);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 47);
    assert.equal(chapter.heading, "Chapter Twelve");
    assert.equal(chapter.name, "The Hell Train");
    assert.equal(chapter.folder, "/comics/ch12");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Twelve: The Hell Train.");
    assert.equal(chapter.leaves[46]?.stem, "p45");
  });

  it("opens chapter 13, Pale Moon Rising, with 45 pages", () => {
    const chapter = getComicChapter(13);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 47);
    assert.equal(chapter.heading, "Chapter Thirteen");
    assert.equal(chapter.name, "Pale Moon Rising");
    assert.equal(chapter.folder, "/comics/ch13");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Thirteen: Pale Moon Rising.");
    assert.equal(chapter.leaves[46]?.stem, "p45");
  });

  it("opens chapter 14, Blood Transfusion, with 45 pages", () => {
    const chapter = getComicChapter(14);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 47);
    assert.equal(chapter.heading, "Chapter Fourteen");
    assert.equal(chapter.name, "Blood Transfusion");
    assert.equal(chapter.folder, "/comics/ch14");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Fourteen: Blood Transfusion.");
    assert.equal(chapter.leaves[46]?.stem, "p45");
  });

  it("opens chapter 15, Witches Brew, with 58 pages", () => {
    const chapter = getComicChapter(15);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 60);
    assert.equal(chapter.heading, "Chapter Fifteen");
    assert.equal(chapter.name, "Witches Brew");
    assert.equal(chapter.folder, "/comics/ch15");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Fifteen: Witches Brew.");
    assert.equal(chapter.leaves[59]?.stem, "p58");
  });

  it("opens chapter 16, Mirror, Mirror, with a title page and 42 pages", () => {
    const chapter = getComicChapter(16);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 44);
    assert.equal(chapter.heading, "Chapter Sixteen");
    assert.equal(chapter.name, "Mirror, Mirror");
    assert.equal(chapter.folder, "/comics/ch16");
    assert.equal(chapter.leaves[0]?.kind, "cover");
    assert.equal(chapter.leaves[1]?.kind, "title");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Sixteen: Mirror, Mirror.");
    assert.equal(chapter.leaves[2]?.stem, "p01");
    assert.equal(chapter.leaves[43]?.stem, "p42");
    assert.equal(leafFromHash(chapter, "#title"), 1);
    assert.equal(leafFromHash(chapter, "#page-1"), 2);
    assert.equal(leafFromHash(chapter, "#page-42"), 43);
  });

  it("opens chapter 17, Petrified Dead, with a title page and 43 pages", () => {
    const chapter = getComicChapter(17);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 45);
    assert.equal(chapter.heading, "Chapter Seventeen");
    assert.equal(chapter.name, "Petrified Dead");
    assert.equal(chapter.folder, "/comics/ch17");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Seventeen: Petrified Dead.");
    assert.equal(chapter.leaves[2]?.stem, "p01");
    assert.equal(chapter.leaves[44]?.stem, "p43");
    assert.equal(leafFromHash(chapter, "#page-43"), 44);
  });

  it("opens chapter 18, Curse of the Spelling Bee, with a title page and 40 pages", () => {
    const chapter = getComicChapter(18);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 42);
    assert.equal(chapter.heading, "Chapter Eighteen");
    assert.equal(chapter.name, "Curse of the Spelling Bee");
    assert.equal(chapter.folder, "/comics/ch18");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Eighteen: Curse of the Spelling Bee.");
    assert.equal(chapter.leaves[2]?.stem, "p01");
    assert.equal(chapter.leaves[41]?.stem, "p40");
    assert.equal(leafFromHash(chapter, "#page-40"), 41);
  });

  it("opens chapter 19, 13 Demons, with a title page and 70 pages", () => {
    const chapter = getComicChapter(19);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 72);
    assert.equal(chapter.heading, "Chapter Nineteen");
    assert.equal(chapter.name, "13 Demons");
    assert.equal(chapter.folder, "/comics/ch19");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Nineteen: 13 Demons.");
    assert.equal(chapter.leaves[2]?.stem, "p01");
    assert.equal(chapter.leaves[71]?.stem, "p70");
    assert.equal(leafFromHash(chapter, "#page-70"), 71);
  });

  it("opens chapter 20, Bad Hair Day, with a title page and 42 pages", () => {
    const chapter = getComicChapter(20);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 44);
    assert.equal(chapter.heading, "Chapter Twenty");
    assert.equal(chapter.name, "Bad Hair Day");
    assert.equal(chapter.folder, "/comics/ch20");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Twenty: Bad Hair Day.");
    assert.equal(chapter.leaves[2]?.stem, "p01");
    assert.equal(chapter.leaves[43]?.stem, "p42");
    assert.equal(leafFromHash(chapter, "#page-42"), 43);
  });

  it("opens chapter 21, Satan, with a title page, 87 story pages, End of Book One, and the Book Two teaser", () => {
    const chapter = getComicChapter(21);
    assert.ok(chapter);
    assert.equal(chapter.leaves.length, 90);
    assert.equal(chapter.heading, "Chapter Twenty-One");
    assert.equal(chapter.name, "Satan");
    assert.equal(chapter.folder, "/comics/ch21");
    assert.equal(chapter.leaves[0]?.stem, "cover");
    assert.equal(chapter.leaves[1]?.alt, "Title page. Demonic Cortex. Chapter Twenty-One: Satan.");
    assert.equal(chapter.leaves[2]?.stem, "p01");
    assert.equal(chapter.leaves[88]?.stem, "p87");
    assert.equal(chapter.leaves[89]?.stem, "p88");
    assert.equal(leafFromHash(chapter, "#page-88"), 89);
  });

  it("has no comic for chapters without art", () => {
    assert.equal(getComicChapter(22), null);
  });
});
