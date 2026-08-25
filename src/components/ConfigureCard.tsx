import { useState } from "react";
import { IoEarth } from "react-icons/io5";

function ConfigureCard() {
  const [isActive, setIsActive] = useState(false);

  const handleSelect = () => {
    setIsActive((prev) => !prev);
  };

  const css = `configure-categories-card ${isActive ? "active" : ""}`;

  return (
    <div className={css} onClick={handleSelect}>
      <IoEarth />
      <h5>GEOGRAPHY</h5>
    </div>
  );
}

export default ConfigureCard;
