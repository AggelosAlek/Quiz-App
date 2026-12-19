import Button from "react-bootstrap/Button";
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
      data-bs-theme="dark"
      contentClassName="resume-modal"
      aria-labelledby="resume-modal-title"
    >
      <Modal.Body>
        <h3 id="resume-modal-title">GAME IN PROGRESS</h3>
        <p className="resume-modal-text">
          You have an unfinished match. Starting a new one will delete it.
        </p>
        <div className="resume-modal-actions">
          <Button variant="success" onClick={onContinue}>
            Continue game
          </Button>
          <Button variant="outline-danger" onClick={onNewGame}>
            Discard and start new
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default ResumeGameModal;
