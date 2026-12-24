// src/components/CategoryIcon.tsx
import { CATEGORY_ICONS } from "../utils/categoryIcons";

interface CategoryIconProps {
  iconName: string;
}

export function CategoryIcon({ iconName }: CategoryIconProps) {
  const Icon = CATEGORY_ICONS[iconName];
  return Icon ? <Icon /> : null; // unknown name = no icon
}
