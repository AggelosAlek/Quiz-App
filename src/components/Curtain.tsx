import { motion, MotionConfig } from "motion/react";
import { IoGameControllerOutline } from "react-icons/io5";
import { useAppSelector } from "../hooks";

// Time the curtains take to close/open. Exported so callers can wait for it.
export const CURTAIN_MS = 800;

const slide = {
  duration: CURTAIN_MS / 1000,
  ease: [0.76, 0, 0.24, 1],
} as const;

function Curtain() {
  const closed = useAppSelector((state) => state.ui.curtainClosed);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`curtain ${closed ? "curtain-closed" : ""}`}
        aria-hidden={!closed}
      >
        {/* Both panels cover the whole screen and are cut diagonally, so 60%
            is enough to move them out. initial={false}: no animation on load */}
        <motion.div
          className="curtain-panel curtain-left"
          initial={false}
          animate={{ x: closed ? "0%" : "-60%" }}
          transition={slide}
        >
          <div className="curtain-fill" />
        </motion.div>
        <motion.div
          className="curtain-panel curtain-right"
          initial={false}
          animate={{ x: closed ? "0%" : "60%" }}
          transition={slide}
        >
          <div className="curtain-fill" />
        </motion.div>

        {/* pops in when the panels have (almost) met, leaves before they open */}
        <motion.div
          className="curtain-loader"
          initial={false}
          animate={{ opacity: closed ? 1 : 0, scale: closed ? 1 : 0.5 }}
          transition={
            closed
              ? {
                  type: "spring",
                  stiffness: 300,
                  damping: 18,
                  delay: (CURTAIN_MS / 1000) * 0.8,
                }
              : { duration: 0.2 }
          }
        >
          <div className="curtain-badge">
            <div className="curtain-ring" />
            <IoGameControllerOutline />
          </div>
          <div className="curtain-label" role="status">
            LOADING QUESTIONS
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}

export default Curtain;
