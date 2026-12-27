import { useState } from "react";
import { TbRefresh } from "react-icons/tb";
import Modal from "react-bootstrap/Modal";
import type { Question } from "../types/types";
import QuestionImage from "./QuestionImage";
import Top5Answer from "./Top5Answer";

interface QuestionModalProps {
  show: boolean;
  question: Question | null;
  categoryName?: string;
  // the points earned, before double points. Each question type has its own rules.
  onResult: (points: number) => void;
  onClose?: () => void; // only for the admin preview, players can't close it
  onReroll?: () => void; // left out = no reroll button
  rerolling?: boolean; // the new question is loading
  rerollError?: string | null;
}

function QuestionModal({
  show,
  question,
  categoryName,
  onResult,
  onClose,
  onReroll,
  rerolling = false,
  rerollError = null,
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
    onResult(correct ? question.multiplier : 0);
  };

  const handleReroll = () => {
    setSelectedOption(null); // the new question has other options
    onReroll?.();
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
        disabled={showAnswer || rerolling}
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
        // with options, the player has to pick one first. Not while rerolling:
        // the new question would arrive with its answer already showing
        disabled={
          rerolling || (options !== undefined && selectedOption === null)
        }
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
        <div className="question-modal-corner">
          {/* gone once the answer shows: too late to swap the question */}
          {onReroll && !showAnswer && (
            <button
              type="button"
              className={`question-modal-reroll ${rerolling ? "loading" : ""}`}
              aria-label="Reroll question"
              title="Reroll question"
              disabled={rerolling}
              onClick={handleReroll}
            >
              <TbRefresh aria-hidden="true" />
            </button>
          )}
          <h5 className="green">{question.multiplier}x</h5>
        </div>
      </div>

      {question.imageUrl && (
        <QuestionImage key={question.imageUrl} src={question.imageUrl} />
      )}

      <p id="question-modal-text" className="question-modal-text">
        {question.text}
      </p>

      {question.top5 ? (
        // key: a new question starts with empty slots and no mistakes
        <Top5Answer
          key={question.id}
          answers={question.top5}
          onFinish={onResult}
        />
      ) : (
        <>
          {options && <div className="question-options">{options}</div>}

          {showAnswer && !options && (
            <p className="question-modal-answer green">{question.answer}</p>
          )}

          <div className="question-modal-buttons">{buttons}</div>
        </>
      )}

      {rerollError && (
        <p role="alert" className="text-danger text-center mb-0">
          {rerollError}
        </p>
      )}

      {onClose && (
        <button className="question-modal-close" onClick={onClose}>
          Close preview
        </button>
      )}
    </Modal>
  );
}

export default QuestionModal;
