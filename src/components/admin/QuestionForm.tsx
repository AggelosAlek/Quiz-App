import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import QuestionModal from "../QuestionModal";
import {
  createQuestion,
  updateQuestion,
  type QuestionInput,
} from "../../services/questionsApi";
import {
  IMAGE_TYPES,
  MAX_IMAGE_MB,
  uploadImage,
} from "../../services/storageApi";
import { normalize } from "../../utils/matchAnswer";
import { TOP5_SIZE, top5Ranks } from "../../utils/top5";
import type {
  Category,
  Competition,
  Question,
  Top5Entry,
} from "../../types/types";

// Categories that are useless without a picture, with the text they start with
const IMAGE_CATEGORY_TEXTS: Record<number, string> = {
  3: "Which club has this logo?", // Guess The Logo
  5: "Who is the following manager?", // Manager ID
  6: "Who is the following player?", // Player ID
};
const MULTIPLE_CHOICE_ID = 4; // the only category with options
const TOP5_ID = 7; // its questions have a list of 5+ answers instead of one
const TOP5_MULTIPLIER = 3; // all 5 found = 3 points, the most a top 5 gives

// a new array of new objects each time, so the boxes never share one
const emptyTop5 = () =>
  Array.from({ length: TOP5_SIZE }, () => ({ name: "", value: "" }));
const MULTIPLIERS = [1, 2, 3] as const;

interface QuestionFormProps {
  categories: Category[];
  competitions: Competition[];
  categoryId: number; // the category picked in the sidebar
  question: Question | null; // null = adding a new one
  onSaved: () => void;
  onCancel: () => void;
}

// The fields only take their starting values from "question", so the parent
// gives this component a key: another question means a fresh form.
function QuestionForm({
  categories,
  competitions,
  categoryId,
  question,
  onSaved,
  onCancel,
}: QuestionFormProps) {
  const [movedTo, setMovedTo] = useState<number | null>(null); // null = not moved
  const [multiplier, setMultiplier] = useState(question?.multiplier ?? 1);
  const [typedText, setTypedText] = useState<string | null>(null); // null = not changed
  const [answer, setAnswer] = useState(question?.answer ?? "");
  const [imageUrl, setImageUrl] = useState(question?.imageUrl ?? "");
  // A chosen file is only uploaded on save, so cancelled questions leave no
  // pictures behind. Until then "url" shows it straight from this computer.
  const [newImage, setNewImage] = useState<{ file: File; url: string } | null>(
    null,
  );
  const [options, setOptions] = useState(question?.options?.join(", ") ?? "");
  // one box per rank, so the order is kept
  const [top5, setTop5] = useState<{ name: string; value: string }[]>(
    question?.top5?.map(({ name, value }) => ({ name, value: value ?? "" })) ??
      emptyTop5(),
  );

  // a question can be about several competitions, or none (a general one)
  const [competitionIds, setCompetitionIds] = useState<string[]>(
    question?.competitionIds ?? [],
  );

  const [preview, setPreview] = useState<QuestionInput | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formCategoryId = movedTo ?? categoryId;
  const category = categories.find((cat) => cat.id === formCategoryId);
  const defaultText = IMAGE_CATEGORY_TEXTS[formCategoryId];
  const needsImage = defaultText !== undefined;
  const isMultiple = formCategoryId === MULTIPLE_CHOICE_ID;
  const isTop5 = formCategoryId === TOP5_ID;
  const text = typedText ?? question?.text ?? defaultText ?? "";

  // Turns the fields into a question, or shows an error and returns null.
  // Preview and save both use it, so the preview is exactly what gets saved.
  const buildQuestion = (): QuestionInput | null => {
    setError(null);

    // Firestore rejects undefined, so an empty value is left out, not saved
    const top5List: Top5Entry[] = top5.map(({ name, value }) =>
      value.trim()
        ? { name: name.trim(), value: value.trim() }
        : { name: name.trim() },
    );
    const top5Names = top5List.map((entry) => entry.name);

    const input: QuestionInput = {
      categoryId: formCategoryId,
      multiplier: isTop5 ? TOP5_MULTIPLIER : multiplier,
      text: text.trim(),
      // a top 5 still needs an answer, so it's the names, in rank order
      answer: isTop5 ? top5Names.join(", ") : answer.trim(),
    };

    if (isTop5) {
      if (top5Names.some((name) => name === "")) {
        setError(`Fill in all ${TOP5_SIZE} names`);
        return null;
      }
      // compared the way the game compares guesses, so "Salah" and "salah"
      // count as the same name
      if (new Set(top5Names.map(normalize)).size !== top5Names.length) {
        setError("Every name must be different");
        return null;
      }
      // a name after the 5th only belongs if it's tied with the 5th,
      // otherwise players could never find all the names that count
      const ranks = top5Ranks(top5List);
      const notTied = ranks.findIndex((rank) => rank > TOP5_SIZE);
      if (notTied !== -1) {
        setError(
          `Name ${notTied + 1} isn't tied with name ${TOP5_SIZE}: give it exactly the same value, or remove it`,
        );
        return null;
      }
      input.top5 = top5List;
    }

    // Firestore rejects undefined and setDoc replaces the whole question,
    // so leaving it out is also how all competitions get removed.
    // Saved in the order of the competitions list, not the order clicked,
    // so the same choice is always stored the same way.
    const pickedIds = competitions
      .map((competition) => competition.id)
      .filter((id) => competitionIds.includes(id));
    if (pickedIds.length > 0) input.competitionIds = pickedIds;

    if (!input.text || !input.answer) {
      setError("Fill in the question and the answer");
      return null;
    }

    // Firestore rejects undefined, so only add these when they have a value
    const image = imageUrl.trim();
    if (newImage) {
      input.imageUrl = newImage.url; // replaced by the real link on save
    } else if (image) {
      // "/bios/..." is a file in public/bios
      if (!image.startsWith("https://") && !image.startsWith("/bios/")) {
        setError("The image must start with https:// or /bios/");
        return null;
      }
      input.imageUrl = image;
    } else if (needsImage) {
      setError("This category needs an image");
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

  const handleChooseImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      setError("Choose a PNG, JPG or WebP image");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`The image must be smaller than ${MAX_IMAGE_MB} MB`);
      e.target.value = "";
      return;
    }
    setError(null);
    setNewImage({ file, url: URL.createObjectURL(file) });
  };

  const removeImage = () => {
    if (newImage) URL.revokeObjectURL(newImage.url); // frees the memory
    setNewImage(null);
    setImageUrl("");
  };

  const updateTop5 = (index: number, field: "name" | "value", text: string) => {
    setTop5((prev) =>
      prev.map((entry, i) =>
        i === index ? { ...entry, [field]: text } : entry,
      ),
    );
  };

  // for players tied with the 5th
  const addTop5Row = () => {
    setTop5((prev) => [...prev, { name: "", value: "" }]);
  };

  const removeTop5Row = (index: number) => {
    setTop5((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleCompetition = (id: string) => {
    setCompetitionIds((prev) =>
      prev.includes(id)
        ? prev.filter((picked) => picked !== id)
        : [...prev, id],
    );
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
      if (newImage) {
        const link = await uploadImage(newImage.file);
        input.imageUrl = link;
        // if saving fails after this, trying again won't upload it twice
        removeImage();
        setImageUrl(link);
      }

      if (question) {
        await updateQuestion(question.id, input);
      } else {
        await createQuestion(input);
      }
      // keep the multiplier, so adding similar questions is faster
      setTypedText(null);
      setAnswer("");
      setImageUrl("");
      setOptions("");
      setTop5(emptyTop5());
      setCompetitionIds([]);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save question");
    } finally {
      setSaving(false);
    }
  };

  const shownImage = newImage?.url ?? imageUrl.trim();

  const competitionButtons = competitions.map((competition) => {
    const picked = competitionIds.includes(competition.id);
    return (
      <button
        key={competition.id}
        type="button"
        className={`admin-multiplier ${picked ? "active" : ""}`}
        aria-pressed={picked}
        onClick={() => toggleCompetition(competition.id)}
      >
        {competition.name}
      </button>
    );
  });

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

        {isTop5 ? (
          <p className="mb-3">
            Top 5 questions are always {TOP5_MULTIPLIER}x: all 5 found ={" "}
            {TOP5_MULTIPLIER} points, stopping at 4 = 1 point.
          </p>
        ) : (
          <div className="mb-3">
            <p className="mb-2">Multiplier</p>
            <div className="admin-multipliers">{multiplierButtons}</div>
          </div>
        )}

        <Form.Group className="mb-3" controlId="question">
          <Form.Label>Question</Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            placeholder="Enter question"
            value={text}
            onChange={(e) => setTypedText(e.target.value)}
            required
          />
        </Form.Group>

        {isTop5 ? (
          <fieldset className="mb-3">
            <legend className="fs-6">
              The {TOP5_SIZE} names, in rank order. Write each full name the way
              Google shows it: players must type it the same way. The value
              (like "27 goals" or "€100m") shows once the name is found. If more
              players are tied with the 5th, add them too: players then have to
              find any {TOP5_SIZE}, and tied names need the same value.
            </legend>
            {top5.map((entry, index) => (
              <div key={index} className="d-flex gap-2 mb-2">
                <Form.Control
                  type="text"
                  placeholder={`${index + 1}. Name`}
                  aria-label={`Name ${index + 1}`}
                  value={entry.name}
                  onChange={(e) => updateTop5(index, "name", e.target.value)}
                  required
                />
                <Form.Control
                  className="w-50"
                  type="text"
                  placeholder="Value (optional)"
                  aria-label={`Value ${index + 1}, like 27 goals or €100m`}
                  value={entry.value}
                  onChange={(e) => updateTop5(index, "value", e.target.value)}
                />
                {index >= TOP5_SIZE && (
                  <Button
                    variant="outline-light"
                    type="button"
                    aria-label={`Remove name ${index + 1}`}
                    onClick={() => removeTop5Row(index)}
                  >
                    ✕
                  </Button>
                )}
              </div>
            ))}
            <Button
              variant="outline-light"
              size="sm"
              type="button"
              onClick={addTop5Row}
            >
              + Add tied name
            </Button>
          </fieldset>
        ) : (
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
        )}

        <Form.Group className="mb-3" controlId="imageFile">
          <Form.Label>
            Image {needsImage ? "(required)" : "(optional)"}
          </Form.Label>
          {shownImage && (
            <div className="admin-image">
              <img src={shownImage} alt="Chosen for this question" />
              <Button
                variant="outline-light"
                size="sm"
                type="button"
                disabled={saving}
                onClick={removeImage}
              >
                Remove
              </Button>
            </div>
          )}
          {!shownImage && (
            <Form.Control
              type="file"
              accept={IMAGE_TYPES.join(",")}
              onChange={handleChooseImage}
            />
          )}
        </Form.Group>

        {!newImage && (
          <Form.Group className="mb-3" controlId="imageUrl">
            <Form.Label>Or use a link</Form.Label>
            <Form.Control
              type="text"
              placeholder="https://... or /bios/bio-01.png"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </Form.Group>
        )}

        <div className="mb-3">
          <p className="mb-2">Competitions (optional, pick any)</p>
          {competitions.length > 0 ? (
            <div className="admin-competitions">{competitionButtons}</div>
          ) : (
            <p className="text-secondary small mb-0">
              No competitions yet. Add one from the sidebar.
            </p>
          )}
        </div>

        {isMultiple && (
          <Form.Group className="mb-3" controlId="options">
            <Form.Label>Options, separated by commas</Form.Label>
            <Form.Control
              type="text"
              placeholder="Paris, Rome, Madrid, London"
              value={options}
              onChange={(e) => setOptions(e.target.value)}
              required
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
