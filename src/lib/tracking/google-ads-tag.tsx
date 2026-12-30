"use client";

import { useEffect } from "react";

import { GOOGLE_ADS_ENABLED } from "./consent";
import { useConsent } from "./consent-context";
import { startGoogleAds, stopGoogleAds } from "./google-ads";

/** Google Ads, only with marketing consent (google-ads.ts). Renders nothing. */
export function GoogleAdsTag() {
  const { consent } = useConsent();
  const marketing = consent?.marketing;

  useEffect(() => {
    if (!GOOGLE_ADS_ENABLED) return;
    if (marketing === true) startGoogleAds();
    else if (marketing === false) stopGoogleAds();
  }, [marketing]);

  return null;
}
