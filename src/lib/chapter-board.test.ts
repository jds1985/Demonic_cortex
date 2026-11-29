import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { boardChapters, FREE_STATUS, SOON_STATUS } from "./chapter-board";

describe("chapter board", () => {
  it("uses the real names and art for chapters 1 through 11", () => {
    const board = boardChapters();
    assert.equal(board.length, 13);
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
    assert.equal(board[0]?.readHref, "/read/1");
    assert.equal(board[10]?.readHref, "/read/11");
    assert.match(board[0]?.cover?.src ?? "", /\/comics\/ch01\/cover-/);
    assert.match(board[0]?.title?.src ?? "", /\/comics\/ch01\/title-/);
    assert.match(board[10]?.cover?.src ?? "", /\/comics\/ch11\/cover-/);
    assert.match(board[10]?.title?.src ?? "", /\/comics\/ch11\/title-/);
  });

  it("does not invent titles or covers for chapters 12 and 13", () => {
    const board = boardChapters();
    for (const chapter of board.slice(11)) {
      assert.equal(chapter.access, "upcoming");
      assert.equal(chapter.name, null);
      assert.equal(chapter.heading, null);
      assert.equal(chapter.cover, null);
      assert.equal(chapter.title, null);
      assert.equal(chapter.readHref, null);
    }
  });

  it("states which chapters are free and which are coming soon", () => {
    assert.equal(FREE_STATUS, "Chapters 1 through 11 are free to read.");
    assert.equal(SOON_STATUS, "Chapters 12 and 13 are coming soon.");
    assert.equal(`${FREE_STATUS} ${SOON_STATUS}`.includes("through 4"), false);
  });
});
