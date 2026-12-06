"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Records one anonymous "view" per page path: path and event name only, no cookies, no IDs. */
export function PageViewBeacon() {
  const path = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    fetch("/api/event", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path, event: "view" }),
      keepalive: true,
    }).catch(() => {});
  }, [path]);
  return null;
}
