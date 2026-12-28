"use client";

import type { ReactNode } from "react";
import { trackEvent, trackVenueReferral, type AnalyticsProperties } from "@/lib/analytics";

type TrackedExternalLinkProps = {
  href: string;
  eventName: "listing_cta_click" | "map_click";
  properties?: AnalyticsProperties;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
};

export default function TrackedExternalLink({ href, eventName, properties, className, ariaLabel, children }: TrackedExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      onClick={() => {
        const eventProperties = { ...properties, page_path: window.location.pathname };
        trackEvent(eventName, eventProperties);
        if (eventName === "listing_cta_click") trackVenueReferral(eventProperties);
      }}
    >
      {children}
    </a>
  );
}
