import Accordion from "react-bootstrap/Accordion";
import type { AccordionEventKey } from "react-bootstrap/AccordionContext";
import ConfigureCounter from "./ConfigureCounter";
import { useEffect, useState } from "react";
import { MAX_QUESTIONS_PER_CATEGORY, quizActions } from "../store/quiz";
import { useAppDispatch } from "../hooks";
import { CategoryIcon } from "./CategoryIcon";
import { motion } from "motion/react";
import type { Category } from "../types/types";

interface SummaryDropdownProps {
  category: Category;
}

function SummaryDropdown({ category }: SummaryDropdownProps) {
  const dispatch = useAppDispatch();

  const [multipliers, setMultiplier] = useState(category.multipliers);
  // How many questions this category has; the counters cap it at 3
  const totalPoints = Object.values(multipliers).reduce((a, b) => a + b, 0);
  const [activeKey, setActiveKey] = useState<AccordionEventKey>(null);

  // Save every change straight away, so the setup check sees it
  useEffect(() => {
    dispatch(
      quizActions.updateCategoryMultipliers({ id: category.id, multipliers }),
    );
  }, [multipliers, category.id, dispatch]);

  const showMultipliers = Object.entries(category.multipliers).map(
    (multiplier, index) => {
      return (
        <ConfigureCounter
          key={index}
          multiplier={multiplier}
          setMultiplier={setMultiplier}
          totalPoints={totalPoints}
        />
      );
    },
  );

  return (
    <motion.div
      initial={{ x: "-10%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "-10%", opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Accordion
        activeKey={activeKey}
        onSelect={(eventKey) => setActiveKey(eventKey)}
        className="custom-accordion"
      >
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            <CategoryIcon iconName={category?.icon} />
            {category?.name}
          </Accordion.Header>
          <Accordion.Body>
            <p
              className={`question-limit ${totalPoints >= MAX_QUESTIONS_PER_CATEGORY ? "reached" : ""}`}
            >
              {totalPoints}/{MAX_QUESTIONS_PER_CATEGORY} questions
              {totalPoints >= MAX_QUESTIONS_PER_CATEGORY
                ? " · limit reached"
                : ` · max ${MAX_QUESTIONS_PER_CATEGORY} per category`}
            </p>
            {showMultipliers}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </motion.div>
  );
}

export default SummaryDropdown;
