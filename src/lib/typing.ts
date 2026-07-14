export const TYPING_LANGUAGES = {
  ENGLISH: "en",
  CHINESE: "zh",
} as const;

const NON_WORD_CHARACTERS = /[^\p{Letter}\p{Number}]/gu;

export function getTypingTarget(
  station: { nameZh?: string; target?: string; nameEn?: string } | null | undefined,
  language: string,
) {
  if (!station) return "";
  if (language === TYPING_LANGUAGES.CHINESE) {
    return (station.nameZh ?? "")
      .normalize("NFKC")
      .replace(NON_WORD_CHARACTERS, "");
  }
  return (station.target ?? station.nameEn ?? "")
    .normalize("NFKC")
    .toLowerCase();
}

export function normalizeCommittedText(value: string, language: string) {
  const normalized = value.normalize("NFKC");
  return language === TYPING_LANGUAGES.CHINESE
    ? normalized.replace(NON_WORD_CHARACTERS, "")
    : normalized;
}

export function isTypingCharacterMatch(
  typed: string,
  expected: string,
  language: string,
) {
  if (!typed || !expected) return false;
  if (language === TYPING_LANGUAGES.CHINESE) {
    return typed.normalize("NFKC") === expected.normalize("NFKC");
  }
  return typed.toLowerCase() === expected;
}
