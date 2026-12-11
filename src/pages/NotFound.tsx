// part: new — page, the 404, composed of ErrorPage
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ErrorPage } from "@/components/ErrorState";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <ErrorPage
      code="page_not_found"
      call={`open("${location.pathname}")`}
      line={<>Nothing lives at <span className="text-syntax-string">{location.pathname}</span>.</>}
      home
    />
  );
};

export default NotFound;
