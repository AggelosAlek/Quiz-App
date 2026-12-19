import type { ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import ArrowButton from "./buttons/ArrowButton";

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

interface HomeCardProps {
  icon: ReactNode;
  variant: "local" | "online"; // sets the color in _home.scss
  title: string;
  description: string;
  action?: { text: string; link: string }; // no action = coming soon
}

function HomeCard({
  icon,
  variant,
  title,
  description,
  action,
}: HomeCardProps) {
  return (
    // Motion only does the entrance. Hover and press are CSS on the inner card,
    // so the two don't fight over the same transform.
    <motion.div className="home-card-wrapper" variants={cardVariants}>
      <div className={`home-card ${variant} ${action ? "" : "coming-soon"}`}>
        <div className="home-card-top">
          <div className="home-card-icon">{icon}</div>
          {!action && <span className="home-card-badge">Coming soon</span>}
        </div>
        <h3>{title}</h3>
        <p>{description}</p>
        {action && <ArrowButton text={action.text} link={action.link} />}
      </div>
    </motion.div>
  );
}

export default HomeCard;
