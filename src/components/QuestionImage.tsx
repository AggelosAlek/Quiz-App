import { useState } from "react";
import Spinner from "react-bootstrap/Spinner";

interface QuestionImageProps {
  src: string;
}

// Use it with key={src}, so every new image starts again from "loading"
function QuestionImage({ src }: QuestionImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(
    "loading",
  );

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

      {/* always rendered, because the browser has to load it to fire onLoad */}
      <img
        src={src}
        alt="Clue for this question"
        className="question-modal-image"
        hidden={status !== "loaded"}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("failed")}
      />
    </>
  );
}

export default QuestionImage;
