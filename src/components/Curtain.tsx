import { motion } from "motion/react";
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
    <div
      className={`curtain ${closed ? "curtain-closed" : ""}`}
      aria-hidden={!closed}
    >
      {/* initial={false}: start in the current state, don't animate on first render */}
      <motion.div
        className="curtain-panel curtain-left"
        initial={false}
        animate={{ x: closed ? "0%" : "-100%" }}
        transition={slide}
      />
      <motion.div
        className="curtain-panel curtain-right"
        initial={false}
        animate={{ x: closed ? "0%" : "100%" }}
        transition={slide}
      />
      <motion.div
        className="curtain-loader"
        initial={false}
        animate={{ opacity: closed ? 1 : 0 }}
        // when closing, show the loader once the panels have (almost) met
        transition={{
          duration: 0.2,
          delay: closed ? (CURTAIN_MS / 1000) * 0.8 : 0,
        }}
      >
        <div className="spinner-border text-success" role="status" />
        <h4 className="mt-3">LOADING QUESTIONS</h4>
      </motion.div>
    </div>
  );
}

export default Curtain;
