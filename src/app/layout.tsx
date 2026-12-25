import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SyncStarter } from "@/components/sync-starter";
import { Toaster } from "@/components/toast";
import { jsonLd, site } from "@/lib/site";
import "./globals.css";

const latin = Anek_Latin({ subsets: ["latin"], variable: "--font-anek", axes: ["wdth"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = { themeColor: "#431c54", viewportFit: "cover" };

const organization = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, url: site.url, logo: `${site.url}/icon-512.png` },
    { "@type": "WebSite", "@id": `${site.url}/#site`, name: site.name, url: site.url, inLanguage: "en-IN", publisher: { "@id": `${site.url}/#org` } },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${latin.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organization) }} />
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <Toaster />
        <SyncStarter />
      </body>
    </html>
  );
}
