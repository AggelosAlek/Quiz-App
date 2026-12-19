import type { Player, Question, SelectedCategory } from "../types/types";

const CONFIG_KEY = "quiz_setup_config";
const GAME_KEY = "quiz_game_progress";

interface GameSession {
  questions: Question[];
  answeredQuestionIds: string[];
  selectedCategories: SelectedCategory[];
  currentPlayer: "player1" | "player2";
  players: {
    player1: Player;
    player2: Player;
  };
}

export const loadSetupConfig = (): SelectedCategory[] | undefined => {
  try {
    const serialized = sessionStorage.getItem(CONFIG_KEY);
    return serialized ? JSON.parse(serialized) : undefined;
  } catch (err) {
    console.warn("Could not load setup config from sessionStorage", err);
    return undefined;
  }
};

export const saveSetupConfig = (selectedCategories: SelectedCategory[]) => {
  try {
    const serialized = JSON.stringify(selectedCategories);
    sessionStorage.setItem(CONFIG_KEY, serialized);
  } catch (err) {
    console.warn("Could not save setup config to sessionStorage", err);
  }
};

export const loadGameProgress = (): GameSession | undefined => {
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
