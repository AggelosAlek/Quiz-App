import Accordion from "react-bootstrap/Accordion";
import ConfigureCounter from "./ConfigureCounter";
import { useEffect, useState } from "react";
import { quizActions } from "../store/quiz";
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
  const [totalPoints, setTotalPoints] = useState<number>(0);
  const [activeKey, setActiveKey] = useState<any>(null);

  useEffect(() => {
    let sum = 0;
    const total = Object.values(multipliers);

    for (const num of total) {
      sum += num;
    }

    setTotalPoints(sum);
  }, [multipliers]);

  const showMultipliers = Object.entries(category.multipliers).map(
    (multiplier: any, index) => {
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

  const handleClickSave = () => {
    dispatch(
      quizActions.updateCategoryMultipliers({ id: category.id, multipliers }),
    );
    setActiveKey(null);
  };
  const handleClickCancel = () => {
    setMultiplier(category.multipliers);
  };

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
            {showMultipliers}
            <div className="col-12 d-flex gap-2 justify-content-center align-items-center">
              <button
                className="btn dropdown-btn-green"
                onClick={handleClickSave}
              >
                SAVE
              </button>
              {/* <button className="btn dropdown-btn" onClick={handleClickCancel}>
                CANCEL
              </button> */}
            </div>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </motion.div>
  );
}

export default SummaryDropdown;
