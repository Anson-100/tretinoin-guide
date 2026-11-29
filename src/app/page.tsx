import Navbar from "@/components/Navbar";
import Hero from "@/components/scenes/Hero";
import Information from "@/components/scenes/Information";
import Cleansers from "@/components/scenes/Cleansers";
import Protect from "@/components/scenes/Protect";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Information />
        <Cleansers />
        <Protect />
      </main>
    </>
  );
}
