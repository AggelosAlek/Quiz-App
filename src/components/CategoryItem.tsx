import { useAppSelector } from "../hooks";
import type { Category, Question } from "../types/types";
import { CategoryIcon } from "./CategoryIcon";

interface CategoryItemProps {
  category: Category;
  questions: Question[];
  onClick: (q: Question) => void;
  activeQuestion: Question | null;
}

function CategoryItem({
  category,
  questions,
  onClick,
  activeQuestion,
}: CategoryItemProps) {
  const answeredQuestion = useAppSelector(
    (state) => state.quiz.answeredQuestionIds,
  );
  const multipliers = questions.map((q: Question) => (
    <button
      key={q.id}
      onClick={() => onClick(q)}
      className={`category-item-multiplier ${activeQuestion?.id === q.id ? "active" : ""}`}
      disabled={answeredQuestion.includes(q.id)}
    >
      <span className="h4">{q.multiplier}x</span>
    </button>
  ));

  return (
    <div className="category-item col-12">
      <div className="category-item-title col-4">
        <div className="green">
          <CategoryIcon iconName={category.icon} />
        </div>
        <h3>{category.name}</h3>
      </div>
      <div className="category-item-multiplier-container col-8">
        {multipliers}
      </div>
    </div>
  );
}

export default CategoryItem;
