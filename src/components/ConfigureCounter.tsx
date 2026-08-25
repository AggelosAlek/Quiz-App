import { useState } from "react";

function ConfigureCounter() {
  const [counter, setCounter] = useState(0);

  const decrement = () => {
    setCounter((prevCounter) =>
      prevCounter > 0 ? prevCounter - 1 : prevCounter,
    );
  };
  const increment = () => {
    setCounter((prevCounter) =>
      prevCounter < 3 ? prevCounter + 1 : prevCounter,
    );
  };

  return (
    <div className="col-4">
      <div className="configure-counter-card ">
        <div className="configure-counter-card-title">1X QUESTIONS</div>
        <div className="configure-counter-card-display">
          <button className="counter-button green" onClick={decrement}>
            -
          </button>
          <div className="counter">{counter}</div>
          <button className="counter-button green" onClick={increment}>
            +
          </button>
        </div>
        {counter === 3 && (
          <div className="configure-limit-warning green">LIMIT REACHED</div>
        )}
      </div>
    </div>
  );
}

export default ConfigureCounter;
