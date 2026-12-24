import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import {
  competitionIdFromName,
  createCompetition,
} from "../../services/competitionsApi";
import type { Competition } from "../../types/types";

interface CompetitionFormProps {
  competitions: Competition[]; // the existing ones, to catch duplicates early
  onSaved: () => void;
  onCancel: () => void;
}

function CompetitionForm({
  competitions,
  onSaved,
  onCancel,
}: CompetitionFormProps) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // worked out from the name, not stored in state, so the two can't disagree
  const id = competitionIdFromName(name);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!id) {
      setError("The name needs at least one letter or number");
      return;
    }
    if (competitions.some((competition) => competition.id === id)) {
      setError(`"${name.trim()}" already exists`);
      return;
    }

    setSaving(true);
    try {
      await createCompetition({ id, name: name.trim() });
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
      <h4>New competition</h4>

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
            {saving ? "Saving..." : "Save competition"}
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
