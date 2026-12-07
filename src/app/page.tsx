import Navbar from "@/components/Navbar";
import ScrollMemory from "@/components/ScrollMemory";
import Hero from "@/components/scenes/Hero";
import Information from "@/components/scenes/Information";
import Cleansers from "@/components/scenes/Cleansers";
import Protect from "@/components/scenes/Protect";
import Scams from "@/components/scenes/Scams";
import Tldr from "@/components/scenes/Tldr";
import Conclusion from "@/components/scenes/Conclusion";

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
        <Scams />
        <Tldr />
        <Conclusion />
      </main>
    </>
  );
}
