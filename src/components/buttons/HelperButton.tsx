import type { ReactNode } from "react";

interface HelperButtonProps {
  icon: ReactNode;
  text: string;
  active: boolean; // switched on for the next question
  used: boolean; // already spent in this match
  onToggle: () => void;
}

// Battle page: switches a helper on for the current player's next question
function HelperButton({
  icon,
  text,
  active,
  used,
  onToggle,
}: HelperButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`helper-button ${active ? "active" : ""}`}
      disabled={used}
      onClick={onToggle}
    >
      {icon}
      <span>{used ? `${text} (used)` : text}</span>
    </button>
  );
}

export default HelperButton;
