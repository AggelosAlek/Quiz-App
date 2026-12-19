import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import QuestionModal from "../QuestionModal";
import {
  createQuestion,
  updateQuestion,
  type QuestionInput,
} from "../../services/questionsApi";
import type { Category, Question } from "../../types/types";

// Guess The Logo, Manager ID, Player ID: useless without a picture
const IMAGE_CATEGORY_IDS = [3, 5, 6];
const MULTIPLIERS = [1, 2, 3] as const;

interface QuestionFormProps {
  categories: Category[];
  categoryId: number; // the category picked in the sidebar
  question: Question | null; // null = adding a new one
  onSaved: () => void;
  onCancel: () => void;
}

// The fields only take their starting values from "question", so the parent
// gives this component a key: another question means a fresh form.
function QuestionForm({
  categories,
  categoryId,
  question,
  onSaved,
  onCancel,
}: QuestionFormProps) {
  const [movedTo, setMovedTo] = useState<number | null>(null); // null = not moved
  const [multiplier, setMultiplier] = useState(question?.multiplier ?? 1);
  const [text, setText] = useState(question?.text ?? "");
  const [answer, setAnswer] = useState(question?.answer ?? "");
  const [imageUrl, setImageUrl] = useState(question?.imageUrl ?? "");
  const [isMultiple, setIsMultiple] = useState(question?.options !== undefined);
  const [options, setOptions] = useState(question?.options?.join(", ") ?? "");

  const [preview, setPreview] = useState<QuestionInput | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formCategoryId = movedTo ?? categoryId;
  const category = categories.find((cat) => cat.id === formCategoryId);
  const needsImage = IMAGE_CATEGORY_IDS.includes(formCategoryId);

  // Turns the fields into a question, or shows an error and returns null.
  // Preview and save both use it, so the preview is exactly what gets saved.
  const buildQuestion = (): QuestionInput | null => {
    setError(null);

    const input: QuestionInput = {
      categoryId: formCategoryId,
      multiplier,
      text: text.trim(),
      answer: answer.trim(),
    };

    if (!input.text || !input.answer) {
      setError("Fill in the question and the answer");
      return null;
    }

    // Firestore rejects undefined, so only add these when they have a value
    const image = imageUrl.trim();
    if (image) {
      // "/bios/..." is a file in public/bios
      if (!image.startsWith("https://") && !image.startsWith("/bios/")) {
        setError("The image must start with https:// or /bios/");
        return null;
      }
      input.imageUrl = image;
    } else if (needsImage) {
      setError("This category needs an image link");
      return null;
    }

    if (isMultiple) {
      // "Paris, Rome, " -> ["Paris", "Rome"]
      const optionsList = options
        .split(",")
        .map((option) => option.trim())
        .filter((option) => option !== "");

      if (optionsList.length < 2) {
        setError("Add at least 2 options, separated by commas");
        return null;
      }
      if (new Set(optionsList).size !== optionsList.length) {
        setError("Every option must be different");
        return null;
      }
      if (!optionsList.includes(input.answer)) {
        setError("The answer must be exactly the same as one of the options");
        return null;
      }
      input.options = optionsList;
    }

    return input;
  };

  const handlePreview = () => {
    setPreview(buildQuestion());
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const input = buildQuestion();
    if (!input) return;

    setSaving(true);
    try {
      if (question) {
        await updateQuestion(question.id, input);
      } else {
        await createQuestion(input);
      }
      // keep the multiplier, so adding similar questions is faster
      setText("");
      setAnswer("");
      setImageUrl("");
      setOptions("");
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save question");
    } finally {
      setSaving(false);
    }
  };

  const multiplierButtons = MULTIPLIERS.map((value) => {
    return (
      <button
        key={value}
        type="button"
        className={`admin-multiplier ${value === multiplier ? "active" : ""}`}
        aria-pressed={value === multiplier}
        onClick={() => setMultiplier(value)}
      >
        {value}x
      </button>
    );
  });

  return (
    <div className="admin-card">
      <h4>{question ? "Edit question" : "New question"}</h4>

      <Form onSubmit={handleSubmit}>
        {question && (
          <Form.Group className="mb-3" controlId="category">
            <Form.Label>Category</Form.Label>
            <Form.Select
              value={formCategoryId}
              onChange={(e) => setMovedTo(Number(e.target.value))}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        )}

        <div className="mb-3">
          <p className="mb-2">Multiplier</p>
          <div className="admin-multipliers">{multiplierButtons}</div>
        </div>

        <Form.Group className="mb-3" controlId="question">
          <Form.Label>Question</Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            placeholder="Enter question"
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="answer">
          <Form.Label>Answer</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="imageUrl">
          <Form.Label>
            Image link {needsImage ? "(required)" : "(optional)"}
          </Form.Label>
          <Form.Control
            type="text"
            placeholder="/bios/bio-01.png or https://..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required={needsImage}
          />
        </Form.Group>

        <Form.Check
          className="mb-3"
          type="switch"
          id="isMultiple"
          label="Multiple choice"
          checked={isMultiple}
          onChange={(e) => setIsMultiple(e.target.checked)}
        />

        {isMultiple && (
          <Form.Group className="mb-3" controlId="options">
            <Form.Label>Options, separated by commas</Form.Label>
            <Form.Control
              type="text"
              placeholder="Paris, Rome, Madrid, London"
              value={options}
              onChange={(e) => setOptions(e.target.value)}
            />
          </Form.Group>
        )}

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="d-flex flex-wrap gap-2 mt-4">
          <Button variant="success" type="submit" disabled={saving}>
            {saving ? "Saving..." : question ? "Save changes" : "Add question"}
          </Button>
          <Button
            variant="outline-light"
            type="button"
            disabled={saving}
            onClick={handlePreview}
          >
            Preview
          </Button>
          {question && (
            <Button
              variant="link"
              type="button"
              className="text-light"
              disabled={saving}
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
        </div>
      </Form>

      {preview && (
        <QuestionModal
          show
          question={{ id: "preview", ...preview }}
          categoryName={category?.name}
          onResult={() => setPreview(null)}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}

export default QuestionForm;
