import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { MultiplierCounts } from "../types/types";
import { MAX_QUESTIONS_PER_CATEGORY } from "../store/quiz";

interface ConfigureCounterProps {
  multiplier: [string, number]; // one Object.entries pair: [tier, question count]
  setMultiplier: Dispatch<SetStateAction<MultiplierCounts>>;
  totalPoints: number;
}

function ConfigureCounter({
  multiplier,
  setMultiplier,
  totalPoints,
}: ConfigureCounterProps) {
  const [counter, setCounter] = useState<number>(multiplier[1]);

  useEffect(() => {
    setMultiplier((prev) => {
      const key = multiplier[0];

      return { ...prev, [key]: counter };
    });
  }, [counter]);

  const decrement = () => {
    setCounter((prevCounter) =>
      prevCounter > 0 ? prevCounter - 1 : prevCounter,
    );
  };
  const increment = () => {
    setCounter((prevCounter) =>
      totalPoints < MAX_QUESTIONS_PER_CATEGORY ? prevCounter + 1 : prevCounter,
    );
  };
  // [1,2,3]

  return (
    <div className="configure-counter-card">
      <div className="configure-counter-card-title white">{multiplier[0]}X</div>
      <div className="configure-counter-card-display">
        <button className="counter-button green" onClick={decrement}>
          -
        </button>
        <div className="counter white">{counter}</div>
        <button className="counter-button green" onClick={increment}>
          +
        </button>
      </div>
      {/* {counter === 3 && (
          <div className="configure-limit-warning green">LIMIT REACHED</div>
        )} */}
    </div>
  );
}

export default ConfigureCounter;
