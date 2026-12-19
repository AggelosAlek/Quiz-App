import ArrowButton from "../components/buttons/ArrowButton";
import { IoGameControllerOutline } from "react-icons/io5";
import { AiOutlineGlobal } from "react-icons/ai";

function HomePage() {
  return (
    <section className="Home container">
      <div className="home-text">
        <h1>SELECT MODE</h1>
        <p>
          Choose your arena. Battle friends locally or step onto the global
          stage.
        </p>
      </div>
      <div className="home-cards">
        <div className="home-card">
          <div className="home-card-icon local">
            <IoGameControllerOutline />
          </div>
          <div className="home-card-text">
            <h3>Local Match</h3>
            <p>
              Play against friends on this device. Fast, intense, head-to-head
              action.
            </p>
            <ArrowButton text="ENTER ARENA" link="/configure" />
          </div>
        </div>
        <div className="home-card">
          <div className="home-card-icon online">
            <AiOutlineGlobal />
          </div>
          <div className="home-card-text">
            <h3>Online Arena</h3>
            <p>
              Compete with players worldwide. Climb the ranks and establish
              dominance.
            </p>
            <ArrowButton text="JOIN QUEUE" link={""} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomePage;
