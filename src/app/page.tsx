import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollMemory from "@/components/ScrollMemory";
import Hero from "@/components/scenes/Hero";
import Information from "@/components/scenes/Information";
import Cleansers from "@/components/scenes/Cleansers";
import Protect from "@/components/scenes/Protect";
// import Scams from "@/components/scenes/Scams"; // muted for now
import Tldr from "@/components/scenes/Tldr";

export default function Home() {
  return (
    <>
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
