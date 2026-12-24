import type {
  Player,
  Question,
  SelectedCategory,
  SelectedCompetition,
} from "../types/types";

const CONFIG_KEY = "quiz_setup_config";
const GAME_KEY = "quiz_game_progress";
const SEEN_QUESTIONS_KEY = "quiz_seen_questions";
const VERSION_KEY = "quiz_storage_version";
const STORAGE_VERSION = "1.01"; // bump when the saved data's shape changes+

interface GameSession {
  questions: Question[];
  answeredQuestionIds: string[];
  selectedCategories: SelectedCategory[];
  selectedCompetition: SelectedCompetition;
  currentPlayer: "player1" | "player2";
  players: {
    player1: Player;
    player2: Player;
  };
}

interface SetupConfig {
  selectedCategories: SelectedCategory[];
  selectedCompetition: SelectedCompetition;
}

function migrateStorage() {
  try {
    const userVersion = localStorage.getItem(VERSION_KEY);

    if (userVersion !== STORAGE_VERSION) {
      sessionStorage.removeItem(CONFIG_KEY);
      localStorage.removeItem(GAME_KEY);
      localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
    }
  } catch (err) {
    console.warn("Could not migrate saved data", err);
  }
}

export const loadSetupConfig = (): SetupConfig | undefined => {
  migrateStorage();
  try {
    const serialized = sessionStorage.getItem(CONFIG_KEY);
    return serialized ? JSON.parse(serialized) : undefined;
  } catch (err) {
    console.warn("Could not load setup config from sessionStorage", err);
    return undefined;
  }
};

export const saveSetupConfig = (
  selectedCategories: SelectedCategory[],
  selectedCompetition: SelectedCompetition,
) => {
  try {
    const serialized = JSON.stringify({
      selectedCategories,
      selectedCompetition,
    });

    sessionStorage.setItem(CONFIG_KEY, serialized);
  } catch (err) {
    console.warn("Could not save setup config to sessionStorage", err);
  }
};

export const loadGameProgress = (): GameSession | undefined => {
  migrateStorage();
  try {
    const serialized = localStorage.getItem(GAME_KEY);
    return serialized ? JSON.parse(serialized) : undefined;
  } catch (err) {
    console.warn("Could not load game progress from localStorage", err);
    return undefined;
  }
};

export const saveGameProgress = (game: GameSession) => {
  try {
    const serialized = JSON.stringify(game);
    localStorage.setItem(GAME_KEY, serialized);
  } catch (err) {
    console.warn("Could not save game to localStorage", err);
  }
};

export const clearGameProgress = () => {
  try {
    localStorage.removeItem(GAME_KEY);
  } catch (err) {
    console.warn("Could not clear game progress from localStorage", err);
  }
};

export const loadSeenQuestions = (): string[] | undefined => {
  migrateStorage();
  try {
    const serialized = localStorage.getItem(SEEN_QUESTIONS_KEY);
    return serialized ? JSON.parse(serialized) : undefined;
  } catch (err) {
    console.warn("Could not load seen questions from localStorage", err);
    return undefined;
  }
};

export const saveSeenQuestions = (questions: string[]) => {
  try {
    const serialized = JSON.stringify(questions);
    localStorage.setItem(SEEN_QUESTIONS_KEY, serialized);
  } catch (err) {
    console.warn("Could not save seen questions to localStorage", err);
  }
};
