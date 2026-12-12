// part: new — page, the 404, composed of ErrorPage
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ErrorPage } from "@/components/ErrorState";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  // open_page: none, and under it the address as it was typed (RM57, my pick of 2026-12-12)
  return <ErrorPage call="open_page" status="none" line={`${location.pathname} does not exist`} home />;
};

export default NotFound;
