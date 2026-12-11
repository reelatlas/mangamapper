// part: new — page, the 404, composed of ErrorPage
import { useLocation } from "react-router-dom";
import { useEffect, type ReactNode } from "react";
import { ErrorPage } from "@/components/ErrorState";

// TRY BRANCH ONLY (RM57 round 3): four ways to write the 404's first line, picked by ?syntax=, so each can be shot.
const k = (t: string) => <span className="text-syntax-key">{t}</span>;
const s = (t: string) => <span className="text-syntax-string">{t}</span>;
const m = (t: string) => <span className="text-muted-foreground">{t}</span>;
const HEADS: Record<string, (path: string) => ReactNode> = {
  plain: () => <>{k("open")}{m("(")}<wbr />{s("page_not_found")}{m(")")}</>,
  named: (p) => <>{k("open")}{m("(")}<wbr />{s("page_not_found")}{m(": ")}{s(`"${p}"`)}{m(")")}</>,
  arrow: (p) => <>{k("open")}{m("(")}{s(`"${p}"`)}{m(")")}{m(" → ")}{s("page_not_found")}</>,
  comment: (p) => <>{k("open")}{m("(")}{s(`"${p}"`)}{m(")")} {m("// page_not_found")}</>,
};

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  const syntax = new URLSearchParams(location.search).get("syntax") ?? "plain";
  return (
    <ErrorPage
      call="open"
      code="page_not_found"
      head={(HEADS[syntax] ?? HEADS.plain)(location.pathname)}
      line={<>nothing lives at <span className="text-syntax-string">{location.pathname}</span>.</>}
      home
    />
  );
};

export default NotFound;
