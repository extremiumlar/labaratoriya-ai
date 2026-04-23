import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter } from "react-router-dom";
import { PageLoader } from "./components/page-loader";
import { MainLayout } from "./layouts/main-layout";

const HomePage = lazy(() => import("./pages/home-page").then((m) => ({ default: m.HomePage })));
const LabsPage = lazy(() => import("./pages/labs-page").then((m) => ({ default: m.LabsPage })));
const RankingsPage = lazy(() => import("./pages/rankings-page").then((m) => ({ default: m.RankingsPage })));
const NotFoundPage = lazy(() => import("./pages/not-found-page").then((m) => ({ default: m.NotFoundPage })));

function lazyElement(node: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>;
}

export const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: lazyElement(<HomePage />) },
      { path: "labs", element: lazyElement(<LabsPage />) },
      { path: "rankings", element: lazyElement(<RankingsPage />) },
      { path: "*", element: lazyElement(<NotFoundPage />) },
    ],
  },
]);
