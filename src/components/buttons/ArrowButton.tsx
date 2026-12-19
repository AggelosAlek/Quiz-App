import { FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

interface ArrowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text: string;
  link: string;
}

function ArrowButton({ text, link }: ArrowButtonProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(link);
  };

  return (
    <button onClick={handleClick} className="arrow-button">
      <h6>{text}</h6>
      <FaArrowRight />
    </button>
  );
}

export default ArrowButton;
