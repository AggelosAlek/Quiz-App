import { motion } from "motion/react";
import { CgProfile } from "react-icons/cg";
import { IoSettingsSharp } from "react-icons/io5";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppSelector } from "../hooks";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const showScore = location.pathname === "/battle";
  const players = useAppSelector((state) => state.quiz.players);

  return (
    <header>
      <div className="container header">
        <div className="logo green" onClick={() => navigate("/")}>
          ELITE STAKES
        </div>
        {showScore && (
          <div className="score d-flex justify-content-center align-items-center gap-2">
            {/* <p>score</p> */}
            <h4 className="green">
              {players.player1.score} - {players.player2.score}
            </h4>
          </div>
        )}
        <div className="header-icons">
          <div className="header-icon" onClick={() => navigate("/admin")}>
            <CgProfile />
          </div>
          <motion.div
            whileHover={{
              rotate: 90,
              transition: { type: "spring", stiffness: 200, damping: 10 },
            }}
            whileTap={{
              rotate: 180,
              scale: 0.9,
              transition: { duration: 0.15 },
            }}
            className="header-icon"
          >
            <IoSettingsSharp />
          </motion.div>
        </div>
      </div>
    </header>
  );
}

export default Header;
