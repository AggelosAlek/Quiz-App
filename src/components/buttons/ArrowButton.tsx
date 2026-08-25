import { FaArrowRight } from "react-icons/fa";

function ArrowButton({ text }: any) {
  return (
    <button className="arrow-button">
      <h6>{text}</h6>
      <FaArrowRight />
    </button>
  );
}

export default ArrowButton;
