import { useState } from "react";
import { isMatch } from "../utils/matchAnswer";
import type { Top5Entry } from "../types/types";
import { TOP5_SIZE, lastPlaceTie, top5Ranks } from "../utils/top5";

const ALLOWED_MISTAKES = 1;
const ALL_FOUND_POINTS = 3;
const ONE_LEFT_POINTS = 1; // only when the player stops one name short

// A letter from another alphabet (Greek, Cyrillic...): "a letter" (\p{L})
// that isn't "a Latin letter". Accented letters like é are Latin, so they
// pass, and normalize() then removes the accent.
const NON_LATIN_LETTER = /(?!\p{Script=Latin})\p{L}/u;

interface Top5AnswerProps {
  // in rank order. More than 5 when players are tied for the last place
  answers: Top5Entry[];
  onFinish: (points: number) => void;
}

// The player types names one at a time, in any order, until 5 are found.
// With a tie for the last place, everyone above it must be found, plus as
// many of the tied players as there are seats left. Players always see 5
// places and aren't told about the tie.
// All 5 = 3 points. Stopping at 4 = 1 point. The 2nd mistake ends it with 0.
function Top5Answer({ answers, onFinish }: Top5AnswerProps) {
  const [guess, setGuess] = useState("");
  const [found, setFound] = useState<string[]>([]); // names found so far
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [points, setPoints] = useState<number | null>(null); // null = still guessing

  const finished = points !== null;
  const mistakesLeft = ALLOWED_MISTAKES - mistakes; // 0 = the next one ends it
  const oneLeft = found.length === TOP5_SIZE - 1;
  const ranks = top5Ranks(answers);
  const tie = lastPlaceTie(answers);

  const isInTie = (name: string) =>
    tie !== null &&
    ranks[answers.findIndex((entry) => entry.name === name)] === tie.rank;
  const foundInTie = found.filter(isInTie).length;
  const tieFull = tie !== null && foundInTie === tie.seats;

  const handleGuess = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (finished || guess.trim() === "") return;

    // Most likely the keyboard was left on another language. Not a mistake,
    // and the guess stays in the box so the player can see what went wrong.
    if (NON_LATIN_LETTER.test(guess)) {
      setMessage("Use English letters");
      return;
    }

    const answer = answers.find((entry) => isMatch(guess, entry.name))?.name;
    setGuess("");

    if (answer && found.includes(answer)) {
      // typing a found name again isn't a mistake, just a slip
      setMessage(`${answer} is already found`);
      return;
    }

    if (answer && tieFull && isInTie(answer)) {
      // right, but the tied places are taken: not a mistake, and it doesn't
      // count. Vague on purpose, so it doesn't give the tie away.
      setMessage("That place is already taken. Try another name");
      return;
    }

    if (answer) {
      const newFound = [...found, answer];
      setFound(newFound);
      setMessage(null);
      if (newFound.length === TOP5_SIZE) {
        setPoints(ALL_FOUND_POINTS);
      }
      return;
    }

    const newMistakes = mistakes + 1;
    setMistakes(newMistakes);
    if (newMistakes > ALLOWED_MISTAKES) {
      setMessage(`"${guess.trim()}" isn't in the top 5`);
      setPoints(0); // even with 4 found: going for the 5th was the risk
    } else {
      setMessage(
        `"${guess.trim()}" isn't in the top 5. One more mistake ends it`,
      );
    }
  };

  const handleStop = () => {
    setMessage(null);
    setPoints(oneLeft ? ONE_LEFT_POINTS : 0);
  };

  // Always 5 places. The ones above a tie are fixed. The tied places fill in
  // the order the names are found; at the end, empty ones show tied names
  // the player missed. Tied names that don't fit are never shown.
  const fixedEntries = answers.slice(0, tie ? tie.rank - 1 : TOP5_SIZE);
  const tiedEntries = answers.filter((_, index) => ranks[index] === tie?.rank);
  const tiedFound = found.flatMap((name) =>
    tiedEntries.filter((entry) => entry.name === name),
  );
  const tiedMissed = tiedEntries.filter((entry) => !found.includes(entry.name));
  const shownEntries = [
    ...fixedEntries,
    ...[...tiedFound, ...tiedMissed].slice(0, tie?.seats ?? 0),
  ];

  // Found names show straight away, the rest at the end
  const slots = shownEntries.map(({ name, value }, index) => {
    const isFound = found.includes(name);
    const shown = isFound || finished;

    let slotClass = "";
    if (isFound) {
      slotClass = "found";
    } else if (finished) {
      slotClass = "missed";
    }

    return (
      // the index, not the name: before the end, a tied place's name can change
      <li key={index} className={`top5-slot ${slotClass}`}>
        <span className="top5-rank">{index + 1}</span>
        <span className="top5-name">{shown ? name : "?"}</span>
        {shown && value && <span className="top5-value">{value}</span>}
      </li>
    );
  });

  let resultText = "";
  if (points === ALL_FOUND_POINTS) {
    resultText = `All ${TOP5_SIZE} found!`;
  } else if (points !== null && points > 0) {
    resultText = `Stopped at ${found.length}`;
  } else if (points === 0) {
    resultText = "No points";
  }

  return (
    <>
      {/* <details> is a toggle the browser already knows: no state needed,
          and it works with the keyboard and screen readers */}
      {!finished && (
        <details className="top5-rules">
          <summary>How to play</summary>
          <ul>
            <li>
              Type the full name in English, the way Google shows it. Accents
              don't matter.
            </li>
            <li>
              Any order. {ALLOWED_MISTAKES}{" "}
              {ALLOWED_MISTAKES === 1 ? "mistake" : "mistakes"} allowed, the
              next one ends it with 0 points.
            </li>
            <li>
              All {TOP5_SIZE} = {ALL_FOUND_POINTS} points. Stop at{" "}
              {TOP5_SIZE - 1} = {ONE_LEFT_POINTS}{" "}
              {ONE_LEFT_POINTS === 1 ? "point" : "points"}.
            </li>
          </ul>
        </details>
      )}

      <ol className="top5-slots">{slots}</ol>

      {!finished && (
        <>
          <form className="top5-form" onSubmit={handleGuess}>
            <input
              type="text"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Type the full name"
              aria-label="Your guess"
              autoComplete="off"
              autoFocus
            />
            <button type="submit" disabled={guess.trim() === ""}>
              Guess
            </button>
          </form>
          <p className="top5-status">
            Found {found.length}/{TOP5_SIZE} · Mistakes left: {mistakesLeft}
          </p>
        </>
      )}

      {message && (
        <p className="top5-message" role="status">
          {message}
        </p>
      )}

      {finished && (
        <p className={`question-modal-answer ${points > 0 ? "green" : ""}`}>
          {resultText} · {points} {points === 1 ? "point" : "points"}
        </p>
      )}

      <div className="question-modal-buttons">
        {finished ? (
          <button onClick={() => onFinish(points)}>Continue</button>
        ) : (
          <button className={oneLeft ? "" : "wrong"} onClick={handleStop}>
            {oneLeft ? `Take ${ONE_LEFT_POINTS} point` : "Give up"}
          </button>
        )}
      </div>
    </>
  );
}

export default Top5Answer;
