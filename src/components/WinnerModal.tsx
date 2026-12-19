import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import type { Player } from "../types/types";

interface WinnerModalProps {
  show: boolean;
  winnerName: string | null; // null means a draw
  player1: Player;
  player2: Player;
  onContinue: () => void;
}

function WinnerModal({
  show,
  winnerName,
  player1,
  player2,
  onContinue,
}: WinnerModalProps) {
  return (
    <Modal
      show={show}
      centered
      backdrop="static" // only Continue ends the game
      keyboard={false} // same for Escape
      data-bs-theme="dark"
      contentClassName="winner-modal"
      aria-labelledby="winner-modal-title"
    >
      <Modal.Body>
        <p className="winner-modal-label">GAME OVER</p>
        <h2 id="winner-modal-title" className="winner-modal-title green">
          {winnerName === null ? "It's a draw!" : `${winnerName} wins!`}
        </h2>

        <div className="winner-modal-scores">
          <div className="winner-modal-player">
            <span className="winner-modal-name">{player1.name}</span>
            <span className="winner-modal-score">{player1.score}</span>
          </div>
          <span className="winner-modal-separator">-</span>
          <div className="winner-modal-player">
            <span className="winner-modal-name">{player2.name}</span>
            <span className="winner-modal-score">{player2.score}</span>
          </div>
        </div>

        <Button variant="success" onClick={onContinue}>
          Continue
        </Button>
      </Modal.Body>
    </Modal>
  );
}

export default WinnerModal;
