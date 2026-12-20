import { useCallback, useState } from "react";
import HomeCard from "../components/HomeCard";
import Splash from "../components/Splash";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type Variants,
} from "motion/react";
import { IoGameControllerOutline } from "react-icons/io5";
import { AiOutlineGlobal } from "react-icons/ai";

// sessionStorage: the splash plays once per tab, not on every visit to "/"
const SPLASH_KEY = "introSeen";

const pageVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } }, // title first, then the cards
};

const textVariants: Variants = {
  hidden: { opacity: 0, y: -15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

function HomePage() {
  const [showSplash, setShowSplash] = useState(
    () => sessionStorage.getItem(SPLASH_KEY) === null,
  );

  // useCallback: a new function on each render would restart the splash timer
  const handleSplashDone = useCallback(() => {
    sessionStorage.setItem(SPLASH_KEY, "true");
    setShowSplash(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showSplash && <Splash key="splash" onDone={handleSplashDone} />}
      </AnimatePresence>
      <motion.section
        className="Home container"
        variants={pageVariants}
        initial="hidden"
        animate={showSplash ? "hidden" : "show"} // wait for the splash
      >
        <motion.div className="home-text" variants={textVariants}>
          <h1>SELECT MODE</h1>
          <p>
            Choose your arena. Battle friends locally or step onto the global
            stage.
          </p>
        </motion.div>
        <motion.div className="home-cards" variants={pageVariants}>
          <HomeCard
            icon={<IoGameControllerOutline />}
            variant="local"
            title="Local Match"
            description="Play against friends on this device. Fast, intense, head-to-head action."
            action={{ text: "ENTER ARENA", link: "/configure" }}
          />
          <HomeCard
            icon={<AiOutlineGlobal />}
            variant="online"
            title="Online Arena"
            description="Compete with players worldwide. Climb the ranks and establish dominance."
          />
        </motion.div>
      </motion.section>
    </MotionConfig>
  );
}

export default HomePage;
