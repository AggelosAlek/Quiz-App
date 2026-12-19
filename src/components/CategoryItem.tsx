import type { SetStateAction } from "react";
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
  ...rest
}: CategoryItemProps) {
  const answeredQuestion = useAppSelector(
    (state) => state.quiz.answeredQuestionIds,
  );
  // console.log(category);
  // const multipliers = Object.entries(category.multipliers).map(
  //   (multiplier: any) => {
  //     console.log(multiplier);
  //     return (
  //       <div {...rest} className="category-item-multiplier">
  //         <h4>{multiplier}x</h4>
  //       </div>

  //     );
  //   },
  // );

  const multipliers = questions.map((q: Question) => (
    <button
      key={q.id}
      onClick={() => onClick(q)}
      className={`category-item-multiplier ${activeQuestion?.id === q.id && "active"}`}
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
