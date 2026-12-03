import {createBrowserRouter} from "react-router-dom";
import Layout from "./components/Layout";
import { ApiStatus } from './components/ApiStatus'

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <ApiStatus />,
      },
    ],
  },
]);

export default router;
