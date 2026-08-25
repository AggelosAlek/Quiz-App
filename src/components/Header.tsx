import { CgProfile } from "react-icons/cg";
import { IoSettingsSharp } from "react-icons/io5";

function Header() {
  return (
    <header>
      <div className="container header">
        <div className="logo">ELITE STAKES</div>
        <div className="header-icons">
          <div className="header-icon">
            <CgProfile />
          </div>
          <div className="header-icon">
            <IoSettingsSharp />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
