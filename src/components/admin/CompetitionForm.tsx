import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import {
  competitionIdFromName,
  createCompetition,
  renameCompetition,
} from "../../services/competitionsApi";
import type { Competition } from "../../types/types";

interface CompetitionFormProps {
  competitions: Competition[]; // the existing ones, to catch duplicates early
  competition: Competition | null; // null = adding a new one
  onSaved: () => void;
  onCancel: () => void;
}

// The name only takes its starting value from "competition", so the parent
// gives this component a key, like QuestionForm.
function CompetitionForm({
  competitions,
  competition,
  onSaved,
  onCancel,
}: CompetitionFormProps) {
  const [name, setName] = useState(competition?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // worked out from the name, not stored in state, so the two can't disagree
  const nameId = competitionIdFromName(name);
  // an existing competition keeps its id, whatever the new name is
  const id = competition?.id ?? nameId;

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!nameId) {
      setError("The name needs at least one letter or number");
      return;
    }
    // Names are compared too, not only ids: after a rename the two can differ
    const duplicate = competitions.find(
      (other) =>
        other.id !== competition?.id &&
        (other.id === id || competitionIdFromName(other.name) === nameId),
    );
    if (duplicate) {
      setError(`"${duplicate.name}" already exists (id: ${duplicate.id})`);
      return;
    }

    setSaving(true);
    try {
      if (competition) {
        await renameCompetition(competition.id, name.trim());
      } else {
        await createCompetition({ id, name: name.trim() });
      }
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't save competition",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-card">
      <h4>{competition ? "Edit competition" : "New competition"}</h4>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="competition-name">
          <Form.Label>Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="e.g. Premier League, World Cup 2022"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Form.Text>
            Id: <code>{id || "…"}</code>. Questions store the id, so it stays
            the same even if the name changes later.
          </Form.Text>
        </Form.Group>

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="d-flex gap-2">
          <Button variant="success" type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : competition
                ? "Save changes"
                : "Save competition"}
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

export default CompetitionForm;
