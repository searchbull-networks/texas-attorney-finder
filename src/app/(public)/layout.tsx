import Script from "next/script";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import {
  getSiteSettingsMap,
  getTopCities,
  getCategories,
} from "@/lib/supabase/queries";

/** Public site shell: header, footer, analytics, and custom scripts */
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, cities, categories] = await Promise.all([
    getSiteSettingsMap(),
    getTopCities(50),
    getCategories(50),
  ]);

  return (
    <>
      {/* Google Analytics 4 */}
      {settings.ga_id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${settings.ga_id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${settings.ga_id}');
            `}
          </Script>
        </>
      )}

      {/* Google AdSense loader */}
      {settings.adsense_id && (
        <Script
          id="adsense-init"
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${settings.adsense_id}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}

      {/* Custom header scripts from admin settings */}
      {settings.header_scripts && (
        <div
          dangerouslySetInnerHTML={{ __html: settings.header_scripts }}
          suppressHydrationWarning
        />
      )}

      <Header settings={settings} cities={cities} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} cities={cities} categories={categories} />

      {/* Custom footer scripts from admin settings */}
      {settings.footer_scripts && (
        <div
          dangerouslySetInnerHTML={{ __html: settings.footer_scripts }}
          suppressHydrationWarning
        />
      )}
    </>
  );
}
