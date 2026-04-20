import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { routeMeta } from "../routes/routeConfig";

const DEFAULT_TITLE = "ScoreBoat";

const matchRoute = (pathname: string) =>
  routeMeta.find((route) => route.path === pathname);

const PageTitleManager = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const matchedRoute = matchRoute(location.pathname);

    if (!matchedRoute) {
      document.title = DEFAULT_TITLE;
      return;
    }

    document.title =
      typeof matchedRoute.title === "function"
        ? matchedRoute.title(searchParams)
        : matchedRoute.title;
  }, [location.pathname, searchParams]);

  return null;
};

export default PageTitleManager;
