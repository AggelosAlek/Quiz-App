import { Button, Form } from "react-bootstrap";
import type { Competition } from "../../types/types";
import {
  GENERAL,
  hasFilters,
  NO_FILTERS,
  type Filters,
} from "../../utils/questionFilters";

interface QuestionFiltersProps {
  filters: Filters;
  competitions: Competition[];
  onChange: (filters: Filters) => void;
}

function QuestionFilters({
  filters,
  competitions,
  onChange,
}: QuestionFiltersProps) {
  return (
    <div className="admin-filters">
      <Form.Control
        type="search"
        placeholder="Search question or answer"
        aria-label="Search question or answer"
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
      />
      <div className="d-flex gap-2">
        <Form.Select
          aria-label="Filter by multiplier"
          value={filters.multiplier}
          onChange={(e) => onChange({ ...filters, multiplier: e.target.value })}
        >
          <option value="">All multipliers</option>
          <option value="1">1x</option>
          <option value="2">2x</option>
          <option value="3">3x</option>
        </Form.Select>
        <Form.Select
          aria-label="Filter by competition"
          value={filters.competition}
          onChange={(e) =>
            onChange({ ...filters, competition: e.target.value })
          }
        >
          <option value="">All competitions</option>
          <option value={GENERAL}>General (none)</option>
          {competitions.map((competition) => (
            <option key={competition.id} value={competition.id}>
              {competition.name}
            </option>
          ))}
        </Form.Select>
      </div>
      {hasFilters(filters) && (
        <Button
          variant="outline-light"
          size="sm"
          className="align-self-start"
          onClick={() => onChange(NO_FILTERS)}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}

export default QuestionFilters;
