import {createBrowserRouter} from "react-router-dom";
import Layout from "./components/Layout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <div>Inicio</div>,
      },
    ],
  },
]);

export default router;
