import { useAppDispatch, useAppSelector } from "../hooks";
import { quizActions } from "../store/quiz";
import { CategoryIcon } from "./CategoryIcon";
import { motion, type Variants } from "motion/react";

const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.5,
    y: 20,
  },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 350,
      damping: 22,
    },
  },
};

interface ConfigureCardProps {
  name: string;
  icon: string;
  id: number;
}

function ConfigureCard({ name, icon, id }: ConfigureCardProps) {
  const selectedCategories = useAppSelector(
    (state) => state.quiz.selectedCategories,
  );
  const isActive = selectedCategories.some((category) => category.id === id);
  const dispatch = useAppDispatch();

  const handleSelect = () => {
    dispatch(quizActions.toggleCategory(id));
  };

  return (
    <motion.div
      layout
      variants={cardVariants}
      whileHover={{
        scale: 1.05,
        y: -4,
        transition: { duration: 0.15 },
      }}
      whileTap={{ scale: 0.95 }}
      style={{
        outlineColor: isActive ? "var(--bs-success)" : "transparent",
        color: isActive ? "var(--bs-success)" : "#ffffff",
      }}
      className={`configure-categories-card ${isActive ? "active" : ""}`}
      onClick={handleSelect}
    >
      <motion.div
        animate={{ scale: isActive ? 1.2 : 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
      >
        <CategoryIcon iconName={icon} />
      </motion.div>

      <h5 className="configure-card-text">{name}</h5>
    </motion.div>
  );
}

export default ConfigureCard;
