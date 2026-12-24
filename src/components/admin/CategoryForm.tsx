import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { CategoryIcon } from "../CategoryIcon";
import { createCategory } from "../../services/categoriesApi";
import { ICON_NAMES } from "../../utils/categoryIcons";
import type { Category } from "../../types/types";

const MULTIPLIERS = ["1", "2", "3"] as const; // map keys are strings in Firestore
const MAX_PER_TIER = 5;

interface CategoryFormProps {
  categories: Category[]; // the existing ones, to suggest a free id
  onSaved: (id: number) => void;
  onCancel: () => void;
}

function CategoryForm({ categories, onSaved, onCancel }: CategoryFormProps) {
  // the next number after the biggest id, so it's free unless someone else
  // added one meanwhile (createCategory checks that too)
  const nextId = Math.max(0, ...categories.map((cat) => cat.id)) + 1;

  const [id, setId] = useState(String(nextId));
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(ICON_NAMES[0]);
  const [counts, setCounts] = useState<Record<string, string>>({
    "1": "1",
    "2": "1",
    "3": "1",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Turns the fields into a category, or shows an error and returns null
  const buildCategory = (): Category | null => {
    setError(null);

    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId < 1) {
      setError("The id must be a whole number above 0");
      return null;
    }
    if (categories.some((cat) => cat.id === numericId)) {
      setError(`Id ${numericId} is already used`);
      return null;
    }
    if (!name.trim()) {
      setError("Fill in the name");
      return null;
    }

    const multipliers: Record<string, number> = {};
    for (const tier of MULTIPLIERS) {
      const count = Number(counts[tier]);
      if (!Number.isInteger(count) || count < 0 || count > MAX_PER_TIER) {
        setError(
          `The ${tier}x count must be a whole number from 0 to ${MAX_PER_TIER}`,
        );
        return null;
      }
      multipliers[tier] = count;
    }
    if (Object.values(multipliers).every((count) => count === 0)) {
      setError("A match needs at least 1 question from this category");
      return null;
    }

    return { id: numericId, name: name.trim(), icon, multipliers };
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const category = buildCategory();
    if (!category) return;

    setSaving(true);
    try {
      await createCategory(category);
      onSaved(category.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save category");
    } finally {
      setSaving(false);
    }
  };

  const iconButtons = ICON_NAMES.map((iconName) => {
    return (
      <button
        key={iconName}
        type="button"
        className={`admin-multiplier ${iconName === icon ? "active" : ""}`}
        aria-pressed={iconName === icon}
        aria-label={iconName}
        title={iconName}
        onClick={() => setIcon(iconName)}
      >
        <CategoryIcon iconName={iconName} />
      </button>
    );
  });

  const countFields = MULTIPLIERS.map((tier) => {
    return (
      <Form.Group key={tier} controlId={`category-count-${tier}`}>
        <Form.Label>{tier}x</Form.Label>
        <Form.Control
          type="number"
          min={0}
          max={MAX_PER_TIER}
          step={1}
          value={counts[tier]}
          onChange={(e) =>
            setCounts((prev) => ({ ...prev, [tier]: e.target.value }))
          }
          required
        />
      </Form.Group>
    );
  });

  return (
    <div className="admin-card">
      <h4>New category</h4>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="category-name">
          <Form.Label>Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="e.g. Transfers"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="category-id">
          <Form.Label>Id</Form.Label>
          <Form.Control
            type="number"
            min={1}
            step={1}
            value={id}
            onChange={(e) => setId(e.target.value)}
            required
          />
          <Form.Text>
            Questions point to their category with this number. It can't be
            changed later without moving every question.
          </Form.Text>
        </Form.Group>

        <div className="mb-3">
          <p className="mb-2">Icon</p>
          <div className="admin-multipliers flex-wrap">{iconButtons}</div>
        </div>

        <fieldset className="mb-3">
          <legend className="fs-6">
            Questions per match at each multiplier. Players can change these
            when they set up a match.
          </legend>
          <div className="d-flex gap-2">{countFields}</div>
        </fieldset>

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="d-flex gap-2">
          <Button variant="success" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save category"}
          </Button>
          <Button
            variant="outline-light"
            type="button"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
      </Form>
    </div>
  );
}

export default CategoryForm;
