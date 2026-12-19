import { useState } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import type { Question } from "../types/types";

interface QuestionModalProps {
  show: boolean;
  question: Question | null;
  categoryName?: string;
  onResult: (correct: boolean) => void; // players decide, the parent updates the score
}

interface QuestionBodyProps {
  question: Question;
  categoryName?: string;
  onResult: (correct: boolean) => void;
}

// Separate inner component so "revealed" resets for every new question
// (it is mounted with key={question.id}).
function QuestionBody({ question, categoryName, onResult }: QuestionBodyProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <>
      <Modal.Header>
        <Modal.Title as="h3">{categoryName ?? "Question"}</Modal.Title>
        <span className="question-modal-multiplier green">
          {question.multiplier}x
        </span>
      </Modal.Header>

      <Modal.Body>
        <p className="question-modal-text">{question.text}</p>

        {question.imageUrl && (
          <img
            src={question.imageUrl}
            alt="Question"
            className="question-modal-image"
          />
        )}

        {question.options && (
          <ul className="question-modal-options list-unstyled d-grid gap-2">
            {question.options.map((option) => (
              <li
                key={option}
                className={`question-modal-option ${
                  revealed && option === question.answer ? "correct" : ""
                }`}
              >
                {option}
              </li>
            ))}
          </ul>
        )}

        {/* For multiple choice the correct option is highlighted instead */}
        {revealed && !question.options && (
          <div className="question-modal-answer" aria-live="polite">
            {question.answer}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        {revealed ? (
          <>
            <Button variant="outline-danger" onClick={() => onResult(false)}>
              Mark wrong
            </Button>
            <Button variant="success" onClick={() => onResult(true)}>
              Mark correct
            </Button>
          </>
        ) : (
          <Button variant="success" onClick={() => setRevealed(true)}>
            Show answer
          </Button>
        )}
      </Modal.Footer>
    </>
  );
}

function QuestionModal({
  show,
  question,
  categoryName,
  onResult,
}: QuestionModalProps) {
  return (
    <Modal
      show={show}
      centered
      backdrop="static" // clicking outside must not dismiss a locked question
      keyboard={false} // same for Escape
      fullscreen="sm-down"
      data-bs-theme="dark"
      contentClassName="question-modal"
    >
      {question && (
        <QuestionBody
          key={question.id}
          question={question}
          categoryName={categoryName}
          onResult={onResult}
        />
      )}
    </Modal>
  );
}

export default QuestionModal;
