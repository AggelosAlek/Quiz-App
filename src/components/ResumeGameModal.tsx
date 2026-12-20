import Modal from "react-bootstrap/Modal";

interface ResumeGameModalProps {
  show: boolean;
  onContinue: () => void;
  onNewGame: () => void;
}

function ResumeGameModal({
  show,
  onContinue,
  onNewGame,
}: ResumeGameModalProps) {
  return (
    <Modal
      show={show}
      centered
      backdrop="static" // the player has to choose, no clicking outside
      keyboard={false} // same for Escape
      contentClassName="resume-modal"
      aria-labelledby="resume-modal-title"
      aria-describedby="resume-modal-text"
    >
      <p className="resume-modal-label">GAME IN PROGRESS</p>
      <h2 id="resume-modal-title" className="resume-modal-title green">
        Keep playing?
      </h2>
      <p id="resume-modal-text" className="resume-modal-text">
        You have an unfinished match. Starting a new one will delete it.
      </p>
      <div className="resume-modal-buttons">
        <button type="button" className="discard" onClick={onNewGame}>
          New game
        </button>
        <button type="button" onClick={onContinue}>
          Continue
        </button>
      </div>
    </Modal>
  );
}

export default ResumeGameModal;
