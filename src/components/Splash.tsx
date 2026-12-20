import { useEffect } from "react";
import { motion, type Variants } from "motion/react";

const SPLASH_MS = 1500; // how long it stays before it splits open

const split = { duration: 0.7, ease: [0.76, 0, 0.24, 1] } as const;
const slam = { type: "spring", stiffness: 260, damping: 20, delay: 0.15 } as const;

// side: -1 is left, 1 is right. Words and panels leave at the same speed,
// so each word looks attached to its half.
const panelVariants = (side: -1 | 1): Variants => ({
  hidden: { x: "0%" },
  show: { x: "0%" },
  exit: { x: `${side * 60}%`, transition: split },
});

const wordVariants = (side: -1 | 1): Variants => ({
  hidden: { x: `${side * 60}vw`, opacity: 0 },
  show: { x: "0vw", opacity: 1, transition: slam },
  exit: { x: `${side * 60}vw`, transition: split },
});

const leftPanel = panelVariants(-1);
const rightPanel = panelVariants(1);
const leftWord = wordVariants(-1);
const rightWord = wordVariants(1);

interface SplashProps {
  onDone: () => void;
}

function Splash({ onDone }: SplashProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, SPLASH_MS);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    // aria-hidden: only decoration, the header already has the app's name
    <motion.div
      className="splash"
      aria-hidden="true"
      onClick={onDone} // click to skip
      initial="hidden"
      animate="show"
      exit="exit"
    >
      {/* same panels as the curtain, so both have the same diagonal */}
      <motion.div className="curtain-panel curtain-left" variants={leftPanel}>
        <div className="curtain-fill" />
      </motion.div>
      <motion.div className="curtain-panel curtain-right" variants={rightPanel}>
        <div className="curtain-fill" />
      </motion.div>

      <div className="splash-title">
        <motion.span className="green" variants={leftWord}>
          ELITE
        </motion.span>
        <motion.span variants={rightWord}>STAKES</motion.span>
      </div>
    </motion.div>
  );
}

export default Splash;
