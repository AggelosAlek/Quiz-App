// src/data/categoriesData.ts

export interface CategoryData {
  id: number;
  name: string;
  icon: string;
  multipliers: Record<number, number>;
}

export const CATEGORIES: any = [
  {
    id: 1,
    name: "Geography",
    icon: "earth",
    multipliers: { 1: 1, 2: 1, 3: 1 },
  },
  {
    id: 2,
    name: "History",
    icon: "book",
    multipliers: { 1: 1, 2: 1, 3: 1 },
  },
  {
    id: 3,
    name: "Guess The Logo",
    icon: "logo",
    multipliers: { 1: 0, 2: 1, 3: 1 },
  },
  {
    id: 4,
    name: "Multiple Choice",
    icon: "number",
    multipliers: { 1: 0, 2: 3, 3: 0 },
  },
  {
    id: 5,
    name: "Manager ID",
    icon: "manager",
    multipliers: { 1: 0, 2: 0, 3: 2 },
  },
  {
    id: 6,
    name: "Player ID",
    icon: "player",
    multipliers: { 1: 0, 2: 2, 3: 0 },
  },
];
