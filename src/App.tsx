import { useState } from "react";
import Home from "./pages/Home";
import Header from "./components/Header";
import Configure from "./pages/Configure";

function App() {
  return (
    <>
      <Header />
      <main>
        {/* <Home /> */}
        <Configure />
      </main>
    </>
  );
}

export default App;
