import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { updateMetadata } from "./seo.mjs";

export function useRecordMetadata(name, summary, loading, error) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!loading) updateMetadata(pathname, { name, summary, failed: Boolean(error || !name) });
  }, [pathname, name, summary, loading, error]);
}
