import { useEffect, useState } from "react";
import CategoryItem from "../components/CategoryItem";
import { useAppDispatch, useAppSelector } from "../hooks";
import type { Question } from "../types/types";
import QuestionModal from "../components/QuestionModal";
import { uiActions } from "../store/ui";
import { quizActions, selectGameOver, selectWinner } from "../store/quiz";
import { Navigate } from "react-router-dom";
import { TbMultiplier2X } from "react-icons/tb";
import WinnerModal from "../components/WinnerModal";
import HelperButton from "../components/buttons/HelperButton";

function BattlePage() {
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [show, setShow] = useState(false);

  const [doubleActive, setDoubleActive] = useState(false);

  const players = useAppSelector((s) => s.quiz.players);

  const currentPlayer = useAppSelector((s) => s.quiz.currentPlayer);

  const gameOver = useAppSelector(selectGameOver);
  const gameWinner = useAppSelector(selectWinner);

  const questions = useAppSelector((s) => s.quiz.questions);
  const selectedCategories = useAppSelector(
    (state) => state.quiz.selectedCategories,
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(uiActions.openCurtain());
  }, [dispatch]);

  useEffect(() => {
    questions.forEach((question) => {
      if (question.imageUrl) {
        const image = new Image();
        image.src = question.imageUrl;
      }
    });
  }, [questions]);

  // const openQuestion = (question: Question) => {
  const openQuestion = () => {
    // const q: Question = {
    //   id: "geo-001",
    //   categoryId: "geography",
    //   multiplier: 1,
    //   text: "In which city is the Allianz Arena?",
    //   answer: "Munich",
    // };
    // setActiveQuestion(question);
    if (doubleActive) {
      dispatch(
        quizActions.spendHelper({
          helper: "doublePoints",
          player: currentPlayer,
        }),
      );
    }
    setShow(true);
  };

  const handleResult = (correct: boolean) => {
    setShow(false); // keep activeQuestion so the content doesn't vanish mid-fade

    if (activeQuestion) {
      if (correct) {
        ///add points
        const points = doubleActive
          ? activeQuestion.multiplier * 2
          : activeQuestion.multiplier;

        dispatch(quizActions.updateScore({ player: currentPlayer, points }));
      }

      //disable question
      dispatch(quizActions.updateAnsweredQuestions({ id: activeQuestion.id }));
    }
    if (doubleActive) {
      setDoubleActive(false);
    }
    setActiveQuestion(null); //remove active question

    dispatch(quizActions.changeTurn()); // then switch turn
  };

  const categories = selectedCategories.map((category: any, i) => {
    return (
      <CategoryItem
        key={i}
        onClick={setActiveQuestion}
        activeQuestion={activeQuestion}
        category={category}
        questions={questions.filter((q) => q.categoryId === category.id)}
      />
    );
  });

  const activeCategory = selectedCategories.find(
    (category) => category.id === activeQuestion?.categoryId,
  );

  const findWinner = () => {
    if (gameWinner === "draw") {
      return null;
    }

    return players[gameWinner].name;
  };

  if (questions.length === 0) {
    return <Navigate to="/configure" replace />;
  }

  return (
    <>
      <QuestionModal
        show={show}
        question={activeQuestion}
        categoryName={activeCategory?.name}
        onResult={handleResult}
      />
      <WinnerModal
        show={gameOver}
        winnerName={findWinner()}
        player1={players.player1}
        player2={players.player2}
        onContinue={() => dispatch(quizActions.resetQuiz())}
      />
      <section className="container battle">
        <div className="d-flex flex-column justify-content-center align-items-center gap-3 my-5">
          <h1 className="text-center">
            {players[currentPlayer].name} is playing
          </h1>
          {players[currentPlayer].helpers.doublePoints !== "disabled" && (
            <HelperButton
              icon={<TbMultiplier2X />}
              text="Double points"
              active={doubleActive}
              used={players[currentPlayer].helpers.doublePoints === false}
              onToggle={() => {
                setDoubleActive((prev) => !prev);
              }}
            />
          )}
        </div>
        {categories}
        <div className="my-5 col-12 d-flex align-items-center justify-content-center">
          <button
            onClick={() => openQuestion()}
            className="h5"
            disabled={!activeQuestion}
          >
            Lock in & Play
          </button>
        </div>
      </section>
    </>
  );
}

export default BattlePage;
