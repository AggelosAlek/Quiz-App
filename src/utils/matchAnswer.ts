// Letters that are their own letter in Unicode, not a letter plus an accent,
// so normalize("NFD") can't split them. Add new ones here only.
const SPECIAL_LETTERS: Record<string, string> = {
  ø: "o",
  ß: "ss",
  æ: "ae",
  ł: "l",
  đ: "d",
};

// Built from the map's keys, so the two can't drift apart
const SPECIAL_LETTERS_PATTERN = new RegExp(
  `[${Object.keys(SPECIAL_LETTERS).join("")}]`,
  "g",
);

export function normalize(text: string): string {
  return text
    .trim()
    .toLowerCase() // not toLocaleLowerCase: same result on every device
    .normalize("NFD") // splits "í" into "i" + a separate accent
    .replace(/\p{Diacritic}/gu, "") // removes those accents
    .replace(/\s+/g, " ")
    .replace(SPECIAL_LETTERS_PATTERN, (letter) => SPECIAL_LETTERS[letter]);
}

// True if the guess is the answer's full name, ignoring case, accents and extra spaces
export function isMatch(guess: string, answer: string): boolean {
  return normalize(guess) === normalize(answer);
}
