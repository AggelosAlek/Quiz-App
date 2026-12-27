import { MdOutlineCategory } from "react-icons/md";
import { PiListNumbersLight } from "react-icons/pi";
import { TbMultiplier2X } from "react-icons/tb";
import { IoTrophyOutline } from "react-icons/io5";

import CompetitionPicker from "../components/CompetitionPicker";
import ConfigureCard from "../components/ConfigureCard";
import HelperCard from "../components/HelperCard";
import PlayerNameInput from "../components/PlayerNameInput";

import { useAppDispatch, useAppSelector } from "../hooks";
import SummaryDropdown from "../components/SummaryDropdown";
import RoundButton from "../components/buttons/RoundButton";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

import Spinner from "react-bootstrap/esm/Spinner";
import { uiActions } from "../store/ui";
import {
  quizActions,
  selectGameInProgress,
  selectSetupError,
  selectTotalPoints,
} from "../store/quiz";
import { loadQuestions } from "../store/quiz";

import { CURTAIN_MS } from "../components/Curtain";
import { useState } from "react";
import ResumeGameModal from "../components/ResumeGameModal";
import type { Category, Competition, Player } from "../types/types";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08, // Staggers each card by 0.08s automatically
      delayChildren: 0.1, // Brief wait before starting
    },
  },
};

function ConfigurePage() {
  const [error, setError] = useState<string | null>(null);
  const players = useAppSelector((state) => state.quiz.players);
  const [player1Name, setPlayer1Name] = useState<string>(players.player1.name);
  const [player2Name, setPlayer2Name] = useState<string>(players.player2.name);

  const [doublePoints, setDoublePoints] = useState<boolean>(true);

  const competitions: Competition[] = useAppSelector(
    (state) => state.quiz.competitions,
  );
  const selectedCompetition = useAppSelector(
    (state) => state.quiz.selectedCompetition,
  );
  // const [competitionId, setCompetitionId] = useState<string | null>(null);
  const competitionName =
    competitions.find((competition) => competition.id === selectedCompetition)
      ?.name ?? "All competitions";

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const selectedCategories = useAppSelector(
    (state) => state.quiz.selectedCategories,
  );
  const categories = useAppSelector((state) => state.quiz.categories);
  const loading = useAppSelector((state) => state.quiz.loading);
  const questionsLoading = useAppSelector(
    (state) => state.quiz.questionsLoading,
  );

  const setupError = useAppSelector(selectSetupError);
  const totalPoints = useAppSelector(selectTotalPoints);
  const gameInProgress = useAppSelector(selectGameInProgress);
  const [showResume, setShowResume] = useState(gameInProgress);

  const showCategories = categories.map((category: Category) => {
    return (
      <ConfigureCard
        key={category.id}
        name={category.name}
        icon={category.icon}
        id={category.id}
      />
    );
  });

  const summaryCategories = selectedCategories.map((category: Category) => {
    return <SummaryDropdown key={category.id} category={category} />;
  });

  const handleP1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayer1Name(e.target.value);
  };
  const handleP2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayer2Name(e.target.value);
  };

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const startQuiz = async () => {
    if (questionsLoading) return; // ignore double clicks
    if (setupError) return; // the disabled button is only UI; refuse here too
    setError(null);

    const name1 = player1Name.trim() || "Player 1";
    const name2 = player2Name.trim() || "Player 2";

    const helpers: Player["helpers"] = {
      doublePoints: doublePoints ? true : "disabled",
      fiftyFifty: "disabled",
    };

    dispatch(uiActions.closeCurtain());
    try {
      // await dispatch(loadQuestions()).unwrap();
      await Promise.all([dispatch(loadQuestions()).unwrap(), wait(CURTAIN_MS)]);
      dispatch(quizActions.updatePlayersNames({ name1, name2 }));
      dispatch(quizActions.updatePlayersHelpers({ helpers }));
      setTimeout(() => {
        navigate("/battle");
      }, 1000);
    } catch (err) {
      dispatch(uiActions.openCurtain());
      setError(err instanceof Error ? err.message : "Couldn't load questions");
      console.log("error");
      // stay on the configure page and show "Couldn't load questions" + retry
    }
  };

  const goToBattle = () => {
    navigate("/battle");
  };

  const handleNewGame = () => {
    dispatch(quizActions.resetQuiz());
    setShowResume(false);
  };

  return (
    <section className="container configure">
      <ResumeGameModal
        show={showResume}
        onContinue={goToBattle}
        onNewGame={handleNewGame}
      />
      {loading ? (
        <div className="spinner">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      ) : (
        <div>
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.12 },
              },
            }}
            className="configure-text col-12"
          >
            <motion.h3
              variants={{
                hidden: { opacity: 0, y: 15 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.4, ease: [0.25, 1, 0.5, 1] },
                },
              }}
            >
              CONFIGURE MATCH
            </motion.h3>
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 15 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.4, ease: [0.25, 1, 0.5, 1] },
                },
              }}
            >
              Select categories and difficulty to begin your Tiki Taka quiz.
            </motion.p>
          </motion.div>
          <div className="configure-content col-12">
            <div className="configure-options col-9">
              <div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  className="configure-section-title"
                >
                  <IoTrophyOutline />
                  <h5>COMPETITION</h5>
                </motion.div>
                <CompetitionPicker competitions={competitions} />
              </div>
              <div className="configure-categories">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  className="configure-section-title"
                >
                  <MdOutlineCategory />
                  <h5>CATEGORIES</h5>
                </motion.div>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  className="configure-categories-wrapper"
                >
                  {showCategories}
                </motion.div>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div className="configure-helpers col-12">
                  <div className="configure-section-title">
                    <PiListNumbersLight />
                    <h5>QUESTION HELPERS</h5>
                  </div>
                </div>
                <div className="configure-helpers-wrapper col-12">
                  <HelperCard
                    icon={<TbMultiplier2X />}
                    title="Double points"
                    description="Each player can double one question per match."
                    active={doublePoints}
                    onToggle={() => {
                      setDoublePoints((prev) => !prev);
                    }}
                  />
                </div>
              </motion.div>
            </div>
            <div className="configure-summary col-3">
              <AnimatePresence mode="wait">
                {selectedCategories.length > 0 ? (
                  <motion.div
                    key="summary-card"
                    className="configure-summary-card "
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="configure-summary-title ">
                      <h4 className="underline">Match Summary</h4>
                    </div>
                    <div className="configure-summary-details underline">
                      <p className="summary-competition">
                        Competition
                        <span className="summary-competition-tag">
                          {competitionName}
                        </span>
                      </p>
                      <AnimatePresence mode="popLayout">
                        {summaryCategories}
                      </AnimatePresence>
                      <p className="summary-total">
                        Total points
                        <span className="summary-total-tag">{totalPoints}</span>
                      </p>
                      {/* Own AnimatePresence: popLayout would make the inputs jump */}
                      <AnimatePresence initial={false}>
                        {doublePoints && (
                          <motion.div
                            key="helpers"
                            className="summary-helpers-collapse"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                          >
                            <div className="summary-helpers">
                              <p className="summary-helpers-title">
                                Helpers <span>1 per player</span>
                              </p>
                              <span className="summary-helper">
                                <TbMultiplier2X aria-hidden="true" />
                                Double points
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      {setupError && (
                        <p className="text-warning text-center small mt-3 mb-0">
                          {setupError}
                        </p>
                      )}
                    </div>
                    <div className="player-names">
                      <PlayerNameInput
                        number={1}
                        value={player1Name}
                        onChange={handleP1Change}
                      />
                      <div className="player-names-vs" aria-hidden="true">
                        VS
                      </div>
                      <PlayerNameInput
                        number={2}
                        value={player2Name}
                        onChange={handleP2Change}
                      />
                    </div>
                    <div className="text-center mt-4">
                      <RoundButton
                        disabled={questionsLoading || setupError !== null}
                        onClick={startQuiz}
                      />
                      {error && (
                        <p role="alert" className="text-danger mt-3">
                          {error}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="summary-empty-state"
                    transition={{ duration: 0.2 }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="col-12 mt-5 text-center"
                  >
                    <h3>
                      You need to select at least{" "}
                      <span className="green">3 categories </span>
                      to start the Quiz
                    </h3>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ConfigurePage;
