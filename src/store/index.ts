import { configureStore } from "@reduxjs/toolkit";

import quizReducer from "./quiz";
import uiReducer from "./ui";
import {
  clearGameProgress,
  saveGameProgress,
  saveSeenQuestions,
  saveSetupConfig,
} from "./sessionStorage";

const store = configureStore({
  reducer: {
    quiz: quizReducer,
    ui: uiReducer,
  },
});

store.subscribe(() => {
  const QUIZ = store.getState().quiz;
  saveSetupConfig(QUIZ.selectedCategories, QUIZ.selectedCompetition);
  saveSeenQuestions(QUIZ.seenQuestionIds);

  if (QUIZ.questions.length > 0) {
    const gameProgress = {
      questions: QUIZ.questions,
      answeredQuestionIds: QUIZ.answeredQuestionIds,
      selectedCategories: QUIZ.selectedCategories,
      selectedCompetition: QUIZ.selectedCompetition,
      currentPlayer: QUIZ.currentPlayer,
      players: QUIZ.players,
    };

    saveGameProgress(gameProgress);
  } else {
    clearGameProgress();
  }
});

export default store;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
