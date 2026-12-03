import {createBrowserRouter} from "react-router-dom";
import Layout from "./components/Layout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <div>Inicion</div>,
      },
    ],
  },
]);

export default router;
