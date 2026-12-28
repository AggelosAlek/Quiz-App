import { motion, MotionConfig } from "motion/react";
import { CgProfile } from "react-icons/cg";
import { Link, useLocation } from "react-router-dom";
import { useAppSelector } from "../hooks";

function Header() {
  const location = useLocation();
  const showScore = location.pathname === "/battle";
  const players = useAppSelector((state) => state.quiz.players);
  const currentPlayer = useAppSelector((state) => state.quiz.currentPlayer);

  return (
    <header>
      <div className={`container header ${showScore ? "in-match" : ""}`}>
        <Link className="logo green" aria-label="Tiki Taka" to={"/"}>
          {/* phones hide the rest during a match, leaving "TT" */}
          T<span className="logo-rest">IKI </span>T
          <span className="logo-rest">AKA</span>
        </Link>
        {showScore && (
          <MotionConfig reducedMotion="user">
            <div className="score d-flex justify-content-center align-items-center gap-2">
              <span
                className={`score-name ${currentPlayer === "player1" ? "active" : ""}`}
              >
                {players.player1.name}
              </span>

              <span className="score-points green">
                <motion.span
                  key={`p1-${players.player1.score}`}
                  className="score-value"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  {players.player1.score}
                </motion.span>
                {" - "}
                <motion.span
                  key={`p2-${players.player2.score}`}
                  className="score-value"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  {players.player2.score}
                </motion.span>
              </span>
              <span
                className={`score-name ${currentPlayer === "player2" ? "active" : ""}`}
              >
                {players.player2.name}
              </span>
            </div>
          </MotionConfig>
        )}
        <div className="header-icons">
          <Link className="header-icon green" aria-label="Admin" to={"/admin"}>
            <CgProfile />
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
