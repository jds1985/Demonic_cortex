import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { boardChapters, FREE_STATUS, SOON_STATUS } from "./chapter-board";

describe("chapter board", () => {
  it("uses the real names and art for chapters 1 through 21", () => {
    const board = boardChapters();
    assert.equal(board.length, 22);
    assert.equal(board[0]?.name, "How It Started");
    assert.equal(board[1]?.name, "The Book of Lies");
    assert.equal(board[2]?.name, "Help in the Darkness");
    assert.equal(board[3]?.name, "The Pleasure of Knowing");
    assert.equal(board[4]?.name, "Key Ingredients");
    assert.equal(board[5]?.name, "The Scenic Route");
    assert.equal(board[6]?.name, "Where We're Going");
    assert.equal(board[7]?.name, "Home Fires");
    assert.equal(board[8]?.name, "Blood Prices");
    assert.equal(board[9]?.name, "Six Deadly Souls");
    assert.equal(board[10]?.name, "The Forever Night");
    assert.equal(board[11]?.name, "The Hell Train");
    assert.equal(board[12]?.name, "Pale Moon Rising");
    assert.equal(board[13]?.name, "Blood Transfusion");
    assert.equal(board[14]?.name, "Witches Brew");
    assert.equal(board[15]?.name, "Mirror, Mirror");
    assert.equal(board[16]?.name, "Petrified Dead");
    assert.equal(board[17]?.name, "Curse of the Spelling Bee");
    assert.equal(board[18]?.name, "13 Demons");
    assert.equal(board[19]?.name, "Bad Hair Day");
    assert.equal(board[20]?.name, "Satan");
    assert.equal(board[0]?.readHref, "/read/1");
    assert.equal(board[10]?.readHref, "/read/11");
    assert.equal(board[11]?.readHref, "/read/12");
    assert.equal(board[12]?.readHref, "/read/13");
    assert.equal(board[13]?.readHref, "/read/14");
    assert.equal(board[14]?.readHref, "/read/15");
    assert.equal(board[15]?.readHref, "/read/16");
    assert.equal(board[16]?.readHref, "/read/17");
    assert.equal(board[17]?.readHref, "/read/18");
    assert.equal(board[18]?.readHref, "/read/19");
    assert.equal(board[19]?.readHref, "/read/20");
    assert.equal(board[20]?.readHref, "/read/21");
    assert.match(board[0]?.cover?.src ?? "", /\/comics\/ch01\/cover-/);
    assert.match(board[0]?.title?.src ?? "", /\/comics\/ch01\/title-/);
    assert.match(board[10]?.cover?.src ?? "", /\/comics\/ch11\/cover-/);
    assert.match(board[10]?.title?.src ?? "", /\/comics\/ch11\/title-/);
    assert.match(board[11]?.cover?.src ?? "", /\/comics\/ch12\/cover-/);
    assert.match(board[11]?.title?.src ?? "", /\/comics\/ch12\/title-/);
    assert.match(board[12]?.cover?.src ?? "", /\/comics\/ch13\/cover-/);
    assert.match(board[12]?.title?.src ?? "", /\/comics\/ch13\/title-/);
    assert.match(board[13]?.cover?.src ?? "", /\/comics\/ch14\/cover-/);
    assert.match(board[13]?.title?.src ?? "", /\/comics\/ch14\/title-/);
    assert.match(board[14]?.cover?.src ?? "", /\/comics\/ch15\/cover-/);
    assert.match(board[14]?.title?.src ?? "", /\/comics\/ch15\/title-/);
    assert.match(board[15]?.cover?.src ?? "", /\/comics\/ch16\/cover-/);
    assert.match(board[15]?.title?.src ?? "", /\/comics\/ch16\/title-/);
    assert.match(board[16]?.cover?.src ?? "", /\/comics\/ch17\/cover-/);
    assert.match(board[16]?.title?.src ?? "", /\/comics\/ch17\/title-/);
    assert.match(board[17]?.cover?.src ?? "", /\/comics\/ch18\/cover-/);
    assert.match(board[17]?.title?.src ?? "", /\/comics\/ch18\/title-/);
    assert.match(board[18]?.cover?.src ?? "", /\/comics\/ch19\/cover-/);
    assert.match(board[18]?.title?.src ?? "", /\/comics\/ch19\/title-/);
    assert.match(board[19]?.cover?.src ?? "", /\/comics\/ch20\/cover-/);
    assert.match(board[19]?.title?.src ?? "", /\/comics\/ch20\/title-/);
    assert.match(board[20]?.cover?.src ?? "", /\/comics\/ch21\/cover-/);
    assert.match(board[20]?.title?.src ?? "", /\/comics\/ch21\/title-/);
  });

  it("does not invent titles or covers for chapter 22", () => {
    const board = boardChapters();
    for (const chapter of board.slice(21)) {
      assert.equal(chapter.access, "upcoming");
      assert.equal(chapter.name, null);
      assert.equal(chapter.heading, null);
      assert.equal(chapter.cover, null);
      assert.equal(chapter.title, null);
      assert.equal(chapter.readHref, null);
    }
  });

  it("states which chapters are free and which are coming soon", () => {
    assert.equal(FREE_STATUS, "Chapters 1 through 21 are free to read.");
    assert.equal(SOON_STATUS, "Chapter 22 is coming soon.");
    assert.equal(`${FREE_STATUS} ${SOON_STATUS}`.includes("through 4"), false);
  });
});
