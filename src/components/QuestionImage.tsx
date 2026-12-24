import { useState } from "react";
import { IoClose } from "react-icons/io5";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";

interface QuestionImageProps {
  src: string;
}

const ALT = "Clue for this question";

// Use it with key={src}, so every new image starts again from "loading".
// Clicking the image opens it full screen, to read the small text of a bio.
function QuestionImage({ src }: QuestionImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(
    "loading",
  );
  const [zoomed, setZoomed] = useState(false);

  const closeZoom = () => setZoomed(false);

  return (
    <>
      {status !== "loaded" && (
        <div className="question-modal-placeholder" role="status">
          {status === "loading" ? (
            <Spinner animation="border">
              <span className="visually-hidden">Loading image...</span>
            </Spinner>
          ) : (
            "The image couldn't be loaded"
          )}
        </div>
      )}

      {/* hidden on the button, not the image: no zooming into an image that
          isn't there. The image inside still loads and fires onLoad */}
      <button
        type="button"
        className="question-image-zoom"
        aria-label="Zoom in on the image"
        hidden={status !== "loaded"}
        onClick={() => setZoomed(true)}
      >
        <img
          src={src}
          alt={ALT}
          className="question-modal-image"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
        />
      </button>

      {/* Its own onHide: Escape closes only this, never the question.
          The browser already has the image, so it opens instantly. */}
      <Modal
        show={zoomed}
        fullscreen
        onHide={closeZoom}
        contentClassName="image-lightbox"
        aria-label="Zoomed image"
      >
        <button
          type="button"
          className="image-lightbox-close"
          aria-label="Close"
          onClick={closeZoom}
        >
          <IoClose />
        </button>
        {/* a tap anywhere closes it too: phones have no Escape key */}
        <div className="image-lightbox-body" onClick={closeZoom}>
          <img src={src} alt={ALT} className="image-lightbox-image" />
        </div>
      </Modal>
    </>
  );
}

export default QuestionImage;
