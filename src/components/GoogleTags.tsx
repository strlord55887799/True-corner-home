import Script from "next/script";
import { googleAdsId, googleAnalyticsId } from "@/lib/google-tags";

export function GoogleTags() {
  const adsId = googleAdsId();
  const gaId = googleAnalyticsId();
  const loaderId = adsId || gaId;
  if (!loaderId) return null;

  const configs = [adsId, gaId]
    .filter(Boolean)
    .map((id) => `gtag('config', '${id}');`)
    .join("\n");

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${loaderId}`} strategy="afterInteractive" />
      <Script id="google-tags" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
${configs}`}
      </Script>
    </>
  );
}
