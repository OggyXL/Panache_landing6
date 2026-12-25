import type { Metadata } from "next";

export function pageMeta({ title, description, path, image, index = true }: { title: string; description: string; path: string; image?: { url: string; width: number; height: number; alt: string }; index?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: index ? undefined : { index: false, follow: true },
    openGraph: { type: "website", siteName: "BachatRasoi", locale: "en_IN", title, description, url: path, images: [image ?? { url: "/opengraph-image", width: 1200, height: 630, alt: "BachatRasoi: Aaj kya banaye?" }] },
  };
}
