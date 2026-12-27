import { motion, MotionConfig } from "motion/react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { quizActions } from "../store/quiz";
import type { Competition } from "../types/types";

const STAGGER = 0.06; // seconds between one option and the next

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

  // Each option has its own delay instead of the parent's staggerChildren:
  // the competitions load separately, so they can arrive after the parent has
  // finished animating, and would then all pop in at once.
  // No y movement: on phones the row scrolls, and would show a scrollbar.
  const optionItems = options.map((option, index) => {
    const inputId = `competition-${option.id ?? "all"}`;
    return (
      <motion.div
        key={inputId}
        className="competition-option"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 350,
          damping: 22,
          delay: 0.1 + index * STAGGER,
        }}
      >
        <input
          type="radio"
          name="competition"
          id={inputId}
          className="visually-hidden"
          checked={option.id === selectedCompetition}
          onChange={() => dispatch(quizActions.setCompetition(option.id))}
        />
        <label htmlFor={inputId}>{option.name}</label>
      </motion.div>
    );
  });

  return (
    <MotionConfig reducedMotion="user">
      <fieldset className="competition-picker">
        <legend className="visually-hidden">Competition</legend>
        {optionItems}
      </fieldset>
    </MotionConfig>
  );
}

export default CompetitionPicker;
