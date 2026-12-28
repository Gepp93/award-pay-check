import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { setPageContext, trackPageView } from "@/lib/analytics";

// One page_view per path change (automatic GA page views are disabled in index.html).
// Only a sanitised route label is sent: never report IDs, query strings or hashes.
export default function PageViewTracker() {
  const { pathname } = useLocation();
  const last = useRef<string>();
  useEffect(() => {
    if (last.current === pathname) return;
    setPageContext();
    const t = setTimeout(() => { last.current = pathname; trackPageView(); }, 300); // let page titles update first
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}
