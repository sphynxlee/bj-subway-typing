import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getTypingTarget,
  isTypingCharacterMatch,
  normalizeCommittedText,
  TYPING_LANGUAGES,
} from "./typing.ts";

test("english target lowercases official name", () => {
  const station = { nameEn: "Tiananmen East", target: "tiananmen east", nameZh: "天安门东" };
  assert.equal(getTypingTarget(station, TYPING_LANGUAGES.ENGLISH), "tiananmen east");
});

test("chinese target strips punctuation", () => {
  const station = { nameZh: "天安门东站", nameEn: "x", target: "x" };
  assert.equal(getTypingTarget(station, TYPING_LANGUAGES.CHINESE), "天安门东站");
});

test("english match is case-insensitive", () => {
  assert.equal(isTypingCharacterMatch("T", "t", TYPING_LANGUAGES.ENGLISH), true);
});

test("normalizeCommittedText strips for chinese", () => {
  assert.equal(normalizeCommittedText("天·安", TYPING_LANGUAGES.CHINESE), "天安");
});
