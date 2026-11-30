import Navbar from "@/components/Navbar";
import Hero from "@/components/scenes/Hero";
import Information from "@/components/scenes/Information";
import Cleansers from "@/components/scenes/Cleansers";
import Protect from "@/components/scenes/Protect";
import Tldr from "@/components/scenes/Tldr";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Information />
        <Cleansers />
        <Protect />
        <Tldr />
      </main>
    </>
  );
}
