import HomePage from "./pages/HomePage";
import ConfigurePage from "./pages/ConfigurePage";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Root from "./pages/Root";
import BattlePage from "./pages/BattlePage";
import AdminPage from "./pages/AdminPage";
import RequireAdmin from "./components/admin/RequireAdmin";
import { useEffect } from "react";
import { loadCategories, loadCompetitions } from "./store/quiz";
import { useAppDispatch } from "./hooks";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    // errorElement: <Error />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/configure", element: <ConfigurePage /> },
      { path: "/battle", element: <BattlePage /> },
      {
        path: "/admin",
        element: (
          <RequireAdmin>
            <AdminPage />
          </RequireAdmin>
        ),
      },
    ],
  },
]);

function App() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(loadCategories());
    dispatch(loadCompetitions());
  }, [dispatch]);

  return (
    // <>
    //   <Header />
    //   <main>
    //     <Home />
    //     <Configure />
    //   </main>
    // </>
    <RouterProvider router={router} />
  );
}

export default App;
