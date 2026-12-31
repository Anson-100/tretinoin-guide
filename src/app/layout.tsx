import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.usetretinoin.com"),
  title: "Skincare Stuff",
  description:
    "A plain-language guide to Tretinoin: what it does, the benefits, the drawbacks, a simple routine, and videos from doctors. For informational purposes only.",
  // Link previews. The picture is opengraph-image.png, next to this file.
  openGraph: {
    type: "website",
    url: "/",
    title: "Use Tretinoin: a simple skincare guide",
  },
  twitter: { card: "summary_large_image" },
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
      </body>
    </html>
  );
}
