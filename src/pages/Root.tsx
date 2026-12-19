import { Outlet } from "react-router-dom";

import Header from "../components/Header";
import Curtain from "../components/Curtain";

function Root() {
  return (
    <>
      <Header />
      <main className="content">
        <Curtain />
        <Outlet />
      </main>
    </>
  );
}

export default Root;
