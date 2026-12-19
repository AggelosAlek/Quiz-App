import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import type { Question } from "../types/types";

interface QuestionModalProps {
  show: boolean;
  question: Question | null;
  categoryName?: string;
  onResult: (correct: boolean) => void;
  onClose?: () => void; // only for the admin preview, players can't close it
}

function QuestionModal({
  show,
  question,
  categoryName,
  onResult,
  onClose,
}: QuestionModalProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  if (!question) {
    return null;
  }

  const handleResult = (correct: boolean) => {
    // start clean for the next question
    setShowAnswer(false);
    setSelectedOption(null);
    onResult(correct);
  };

  // only multiple choice questions have options
  const options = question.options?.map((option) => {
    const isSelected = option === selectedOption;

    let optionClass = "";
    if (showAnswer && option === question.answer) {
      optionClass = "correct";
    } else if (showAnswer && isSelected) {
      optionClass = "incorrect";
    } else if (isSelected) {
      optionClass = "selected";
    }

    return (
      <button
        key={option}
        type="button"
        className={`question-option ${optionClass}`}
        aria-pressed={isSelected}
        disabled={showAnswer}
        onClick={() => setSelectedOption(option)}
      >
        {option}
      </button>
    );
  });

  let buttons;
  if (!showAnswer) {
    buttons = (
      <button
        // with options, the player has to pick one first
        disabled={options !== undefined && selectedOption === null}
        onClick={() => setShowAnswer(true)}
      >
        {options ? "Confirm" : "Show answer"}
      </button>
    );
  } else if (options) {
    // the app knows if the selected option is right
    buttons = (
      <button onClick={() => handleResult(selectedOption === question.answer)}>
        Continue
      </button>
    );
  } else {
    // the players decide if the spoken answer was right
    buttons = (
      <>
        <button className="wrong" onClick={() => handleResult(false)}>
          Wrong
        </button>
        <button onClick={() => handleResult(true)}>Correct</button>
      </>
    );
  }

  return (
    <Modal
      show={show}
      centered
      size="lg"
      onHide={onClose}
      backdrop={onClose ? true : "static"}
      keyboard={onClose !== undefined}
      contentClassName="question-modal"
      aria-labelledby="question-modal-text"
    >
      <div className="question-modal-top">
        <h5>{categoryName}</h5>
        <h5 className="green">{question.multiplier}x</h5>
      </div>

      {question.imageUrl && (
        <img
          src={question.imageUrl}
          alt="Clue for this question"
          className="question-modal-image"
        />
      )}

      <p id="question-modal-text" className="question-modal-text">
        {question.text}
      </p>

      {options && <div className="question-options">{options}</div>}

      {showAnswer && !options && (
        <p className="question-modal-answer green">{question.answer}</p>
      )}

      <div className="question-modal-buttons">{buttons}</div>

      {onClose && (
        <button className="question-modal-close" onClick={onClose}>
          Close preview
        </button>
      )}
    </Modal>
  );
}

export default QuestionModal;
