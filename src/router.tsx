import {createBrowserRouter} from "react-router-dom";
import Layout from "./components/Layout";
import { ApiStatus } from './components/ApiStatus'
import LoginPage from "./pages/LoginPages";
import RequireSession from "./auth/RequireSession";


const router = createBrowserRouter([
  {
   element: <RequireSession />,
    children: [
      {
        path: "/",
        element: <Layout />,
        children: [{ index: true, element: <ApiStatus /> }],
      },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
]);

export default router;
