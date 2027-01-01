import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollMemory from "@/components/ScrollMemory";
import Hero from "@/components/scenes/Hero";
import Information from "@/components/scenes/Information";
import Cleansers from "@/components/scenes/Cleansers";
import Protect from "@/components/scenes/Protect";
// import Scams from "@/components/scenes/Scams"; // muted for now
import Tldr from "@/components/scenes/Tldr";

// The blue link in Google and the browser tab. Link previews have their own
// title in layout.tsx.
const title = "Tretinoin: Benefits, Side Effects, and a Simple Routine";

export const metadata: Metadata = {
  title,
  alternates: { canonical: "/" },
};

// Tells search engines the site's name, what the page is, and who wrote it.
// Only say things here that the site itself says.
const url = "https://www.usetretinoin.com/";
const author = { "@type": "Person", name: "Anson", url: `${url}about` };
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${url}#website`,
      url,
      name: "UseTretinoin.com",
      alternateName: "UseTretinoin",
      inLanguage: "en-US",
    },
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: title,
      mainEntityOfPage: url,
      isPartOf: { "@id": `${url}#website` },
      image: `${url}og-usetretinoin.jpg`,
      inLanguage: "en-US",
      author,
      publisher: author,
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ScrollMemory />
      <Navbar />
      <main>
        <Hero />
        <Information />
        <Cleansers />
        <Protect />
        {/* Muted for now. To bring back: uncomment this, its import, and its Navbar link. */}
        {/* <Scams /> */}
        <Tldr />
      </main>
      <Footer />
    </>
  );
}
