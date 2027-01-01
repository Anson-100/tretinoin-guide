import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const description =
    "A plain-language guide to Tretinoin: what it does, the benefits, the drawbacks, a simple routine, and videos from doctors. For informational purposes only.";
const shareTitle = "Use Tretinoin: a simple skincare guide";
const shareImage = {
  url: "https://www.usetretinoin.com/og-usetretinoin.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "UseTretinoin.com: Use Tretinoin. 1 Cleanse, 2 Treat, 3 Protect.",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.usetretinoin.com"),
  title: "UseTretinoin.com",
  description,
  // Link previews. The picture is public/og-usetretinoin.jpg. If it changes,
  // give it a new file name, because apps keep a saved copy of the old one.
  openGraph: {
    type: "website",
    url: "/",
    siteName: "UseTretinoin.com",
    title: shareTitle,
    description,
    images: [{ ...shareImage, secureUrl: shareImage.url }],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description,
    images: [shareImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Apply saved/system theme before paint to avoid a light-mode flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body
        className={`${inter.className} bg-taupe-200 dark:bg-taupe-950 font-sans text-zinc-700 dark:text-zinc-300 antialiased`}
      >
        {children}
        {/* Counts visits. Private numbers, in the Analytics tab on Vercel. */}
        <Analytics />
      </body>
    </html>
  );
}
