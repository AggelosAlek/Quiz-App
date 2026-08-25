import { MdOutlineCategory } from "react-icons/md";
import { PiListNumbersLight } from "react-icons/pi";

import ConfigureCard from "../components/ConfigureCard";
import ConfigureCounter from "../components/ConfigureCounter";

function Configure() {
  return (
    <section className="container configure">
      <div className="configure-text col-12">
        <h3>CONFIGURE MATCH</h3>
        <p>Select categories and difficulty to begin your high-stakes quiz.</p>
      </div>
      <div className="configure-content col-12">
        <div className="configure-options col-9">
          <div className="configure-categories">
            <div className="configure-section-title">
              <MdOutlineCategory />
              <h5>CATEGORIES</h5>
            </div>
            <div className="configure-categories-wrapper">
              <ConfigureCard />
              <ConfigureCard />
              <ConfigureCard />
              <ConfigureCard />
              <ConfigureCard />
              <ConfigureCard />
            </div>
          </div>
          <div className="configure-quantity col-12">
            <div className="configure-section-title">
              <PiListNumbersLight />
              <h5>QUESTION QUANTITY</h5>
            </div>
          </div>
          <div className="configure-quantity-wrapper col-12">
            <ConfigureCounter />
            <ConfigureCounter />
            <ConfigureCounter />
          </div>
        </div>
        <div className="configure-summary col-3">
          <div className="configure-summary-card">
            <div className="configure-summary-title ">
              <h4 className="underline">Match Summary</h4>
            </div>
            <div className="configure-summary-details"></div>
            <div className="configure-summary-button"></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Configure;
