import React from "react";

interface RoundButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onClick: () => void;
}

function RoundButton({ onClick, ...rest }: RoundButtonProps) {
  return (
    <button {...rest} onClick={onClick} className="rounded-btn">
      Start Quiz
    </button>
  );
}

export default RoundButton;
