"use client";

import { useLayoutEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

const storeContainer = "GTM-N234BNJ9";
const container = process.env.NEXT_PUBLIC_GTM_CONTAINER_ID || storeContainer;
const privateRoute = /^\/(admin(?:-portal)?|api|auth|account|checkout|orders|login|signup)(\/|$)/;
const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || (container === storeContainer ? "G-M57DQ68PWF" : "");

export function StoreAnalytics() {
  const pathname = usePathname();
  const track = Boolean(pathname && !privateRoute.test(pathname));

  useLayoutEffect(() => {
    if (!measurementId) return;
    Reflect.set(window, `ga-disable-${measurementId}`, !track);
  }, [track]);

  if (!track || !/^GTM-[A-Z0-9]+$/.test(container)) return null;

  return (
    <Script id="store-google-tag-manager" strategy="lazyOnload">
      {`
        if (!(new RegExp(${JSON.stringify(privateRoute.source)})).test(location.pathname)) {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
          var storeTag = document.createElement('script');
          storeTag.async = true;
          storeTag.fetchPriority = 'low';
          storeTag.src = 'https://www.googletagmanager.com/gtm.js?id=${container}';
          document.head.appendChild(storeTag);
        }
      `}
    </Script>
  );
}
