import type { ReactNode } from "react";

interface HelperCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  active: boolean;
  onToggle: () => void;
}

// Configure page: switches a helper on or off for the whole match
function HelperCard({
  icon,
  title,
  description,
  active,
  onToggle,
}: HelperCardProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      className={`helper-card ${active ? "active" : ""}`}
      onClick={onToggle}
    >
      <span className="helper-card-icon">{icon}</span>
      <span className="helper-card-text">
        <span className="helper-card-title">{title}</span>
        <span className="helper-card-description">{description}</span>
      </span>
      <span className="helper-card-switch" aria-hidden="true" />
    </button>
  );
}

export default HelperCard;
