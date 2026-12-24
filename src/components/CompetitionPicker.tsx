import { useAppDispatch, useAppSelector } from "../hooks";
import { quizActions } from "../store/quiz";
import type { Competition } from "../types/types";

interface CompetitionPickerProps {
  competitions: Competition[];
}

// Configure page: one competition per match, or all of them.
// Real radio buttons, hidden and styled through their labels: the browser
// then gives keyboard use (arrow keys move the choice) and screen reader
// support for free, which a row of plain buttons wouldn't.
function CompetitionPicker({ competitions }: CompetitionPickerProps) {
  const dispatch = useAppDispatch();
  const options = [{ id: null, name: "All competitions" }, ...competitions];
  const selectedCompetition = useAppSelector(
    (state) => state.quiz.selectedCompetition,
  );

  return (
    <fieldset className="competition-picker">
      <legend className="visually-hidden">Competition</legend>
      {options.map((option) => {
        const inputId = `competition-${option.id ?? "all"}`;
        return (
          <div key={inputId} className="competition-option">
            <input
              type="radio"
              name="competition"
              id={inputId}
              className="visually-hidden"
              checked={option.id === selectedCompetition}
              onChange={() => dispatch(quizActions.setCompetition(option.id))}
            />
            <label htmlFor={inputId}>{option.name}</label>
          </div>
        );
      })}
    </fieldset>
  );
}

export default CompetitionPicker;
