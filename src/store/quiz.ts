// src/store/quiz.ts
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  loadGameProgress,
  loadSeenQuestions,
  loadSetupConfig,
} from "./sessionStorage";
import type {
  Category,
  Competition,
  Player,
  Question,
  SelectedCategory,
  SelectedCompetition,
} from "../types/types";
import { fetchCategories } from "../services/categoriesApi";
import {
  fetchQuestionsForSetup,
  fetchReplacement,
} from "../services/questionsApi";
import { fetchCompetitions } from "../services/competitionsApi";

export interface QuizState {
  categories: Category[]; // Categories loaded from Firebase
  selectedCategories: SelectedCategory[];
  competitions: Competition[];
  selectedCompetition: SelectedCompetition;
  loading: boolean;
  error: string | null;
  questions: Question[]; // the questions for the current match
  answeredQuestionIds: string[];
  seenQuestionIds: string[];
  questionsLoading: boolean;
  questionsError: string | null;
  currentPlayer: "player1" | "player2";
  players: {
    player1: Player;
    player2: Player;
  };
}

const setupConfig = loadSetupConfig();
const seenQuestions = loadSeenQuestions();
const gameProgress = loadGameProgress();

const defaultPlayers: QuizState["players"] = {
  player1: {
    name: "Player 1",
    score: 0,
    helpers: {
      doublePoints: true,
      fiftyFifty: "disabled",
    },
  },
  player2: {
    name: "Player 2",
    score: 0,
    helpers: {
      doublePoints: true,
      fiftyFifty: "disabled",
    },
  },
};

const initialQuizState: QuizState = {
  categories: [],
  selectedCategories:
    setupConfig?.selectedCategories || gameProgress?.selectedCategories || [],
  competitions: [],
  selectedCompetition:
    setupConfig?.selectedCompetition ||
    gameProgress?.selectedCompetition ||
    null,
  loading: false,
  error: null,
  questions: gameProgress?.questions || [],
  answeredQuestionIds: gameProgress?.answeredQuestionIds || [],
  seenQuestionIds: seenQuestions || [],
  questionsLoading: false,
  questionsError: null,
  currentPlayer: gameProgress?.currentPlayer || "player1",
  players: gameProgress?.players ?? defaultPlayers,
};

export const loadCategories = createAsyncThunk(
  "quiz/loadCategories",
  async () => {
    const data = await fetchCategories();
    return data;
  },
);

export const loadCompetitions = createAsyncThunk(
  "quiz/loadCompetitions",
  async () => {
    const data = await fetchCompetitions();

    return data;
  },
);

export const loadQuestions = createAsyncThunk(
  "quiz/loadQuestions",
  (_: void, { getState }) => {
    const { selectedCategories, seenQuestionIds } = (
      getState() as { quiz: QuizState }
    ).quiz;
    return fetchQuestionsForSetup(selectedCategories, seenQuestionIds);
  },
);

// Swaps a question on the board for another one like it
export const rerollQuestion = createAsyncThunk(
  "quiz/rerollQuestion",
  (question: Question, { getState }) => {
    const { questions, seenQuestionIds } = (getState() as { quiz: QuizState })
      .quiz;
    return fetchReplacement(question, questions, seenQuestionIds);
  },
);

// Moves the question to the end of the list: the most recently seen
function markSeen(state: QuizState, id: string) {
  state.seenQuestionIds = state.seenQuestionIds.filter((seen) => seen !== id);
  state.seenQuestionIds.push(id);
}

function resetGameState(state: QuizState) {
  state.currentPlayer = "player1";
  state.answeredQuestionIds = [];
  state.players.player1.score = 0;
  state.players.player2.score = 0;
}

const QuizSlice = createSlice({
  name: "quiz",
  initialState: initialQuizState,
  reducers: {
    resetQuiz: (state) => {
      resetGameState(state);
      state.questions = [];
    },

    toggleCategory: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      const index = state.selectedCategories.findIndex((c) => c.id === id);

      if (index !== -1) {
        state.selectedCategories.splice(index, 1); // Remove
      } else {
        // Find category from Firestore-loaded categories list
        const cat = state.categories.find((c) => c.id === id);

        if (cat) {
          state.selectedCategories.push({
            id: cat.id,
            name: cat.name,
            icon: cat.icon,
            multipliers: { ...cat.multipliers },
          });
        }
      }
    },

    setCompetition: (
      state,
      action: PayloadAction<Competition["id"] | null>,
    ) => {
      const competition = action.payload;

      state.selectedCompetition = competition;
    },

    updateCategoryMultipliers: (
      state,
      action: PayloadAction<{
        id: number;
        multipliers: Record<number, number>;
      }>,
    ) => {
      const { id, multipliers } = action.payload;
      const target = state.selectedCategories.find((c) => c.id === id);
      if (target) {
        target.multipliers = multipliers;
      }
    },

    changeTurn: (state) => {
      if (state.currentPlayer === "player1") {
        state.currentPlayer = "player2";
      } else {
        state.currentPlayer = "player1";
      }
    },

    updateScore: (
      state,
      action: PayloadAction<{
        player: "player1" | "player2";
        points: number;
      }>,
    ) => {
      const { player, points } = action.payload;
      state.players[player].score += points;
    },

    updatePlayersNames: (
      state,
      action: PayloadAction<{
        name1: string;
        name2: string;
      }>,
    ) => {
      const { name1, name2 } = action.payload;
      state.players.player1.name = name1;
      state.players.player2.name = name2;
    },

    updatePlayersHelpers: (
      state,
      action: PayloadAction<{
        helpers: Player["helpers"];
      }>,
    ) => {
      const { helpers } = action.payload;
      state.players.player1.helpers = helpers;
      state.players.player2.helpers = helpers;
    },

    spendHelper: (
      state,
      action: PayloadAction<{
        helper: "doublePoints" | "fiftyFifty";
        player: "player1" | "player2";
      }>,
    ) => {
      const { helper, player } = action.payload;
      state.players[player].helpers[helper] = false;
    },

    updateAnsweredQuestions: (
      state,
      action: PayloadAction<{
        id: string;
      }>,
    ) => {
      const { id } = action.payload;

      state.answeredQuestionIds.push(id);
      markSeen(state, id);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(loadCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch categories";
      })
      // No loading or error state for competitions: `loading` and `error`
      // belong to the categories, and sharing them would let whichever
      // request finishes first decide them. If this fails, the list stays
      // empty and the picker offers only "All competitions", a normal match.
      .addCase(loadCompetitions.fulfilled, (state, action) => {
        state.competitions = action.payload;
      })
      .addCase(loadQuestions.pending, (state) => {
        state.questionsLoading = true;
        state.questionsError = null;
      })
      .addCase(loadQuestions.fulfilled, (state, action) => {
        state.questionsLoading = false;
        state.questions = action.payload;
        resetGameState(state);
      })
      .addCase(rerollQuestion.fulfilled, (state, action) => {
        const oldId = action.meta.arg.id;
        const index = state.questions.findIndex((q) => q.id === oldId);
        // answered, or the game was reset, while the new one was loading
        if (index === -1 || state.answeredQuestionIds.includes(oldId)) return;

        state.questions[index] = action.payload;
        // the players read it, so it counts as seen. This is also what makes
        // rerolling again go through every question before repeating one.
        markSeen(state, oldId);
      })
      .addCase(loadQuestions.rejected, (state, action) => {
        state.questionsLoading = false;
        state.questionsError =
          action.error.message || "Failed to fetch questions";
      });
  },
});

// Export the correct actions
export const quizActions = QuizSlice.actions;

export const selectGameInProgress = (state: { quiz: QuizState }) =>
  state.quiz.questions.length > 0 &&
  state.quiz.answeredQuestionIds.length < state.quiz.questions.length;

export const selectGameOver = (state: { quiz: QuizState }) =>
  state.quiz.questions.length > 0 &&
  state.quiz.answeredQuestionIds.length === state.quiz.questions.length;

export const MIN_CATEGORIES = 3;
export const MAX_QUESTIONS_PER_CATEGORY = 3;

// Why the match can't start yet, or null if it can.
export const selectSetupError = (state: { quiz: QuizState }) => {
  const { selectedCategories } = state.quiz;

  if (selectedCategories.length < MIN_CATEGORIES) {
    return `Select at least ${MIN_CATEGORIES} categories (${selectedCategories.length}/${MIN_CATEGORIES})`;
  }

  const totalQuestions = selectedCategories.reduce(
    (sum, category) =>
      sum + Object.values(category.multipliers).reduce((a, b) => a + b, 0),
    0,
  );
  if (totalQuestions === 0) {
    return "Add at least one question";
  }

  return null;
};

// The most points the board can give out: each question is worth its
// multiplier. Shown in the summary only; double points can add more.
export const selectTotalPoints = (state: { quiz: QuizState }) =>
  state.quiz.selectedCategories.reduce(
    (sum, category) =>
      sum +
      Object.entries(category.multipliers).reduce(
        (points, [multiplier, count]) => points + Number(multiplier) * count,
        0,
      ),
    0,
  );

export const selectWinner = (state: { quiz: QuizState }) => {
  const players = state.quiz.players;
  if (players.player1.score > players.player2.score) {
    return "player1";
  } else if (players.player1.score < players.player2.score) {
    return "player2";
  } else return "draw";
};

export default QuizSlice.reducer;
