import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FadeInNow from "@/components/FadeInNow";
import Footer from "@/components/Footer";
import MyRoutine from "@/components/MyRoutine";
import Navbar from "@/components/Navbar";

const title = "About | UseTretinoin.com";
const description = "Who is behind UseTretinoin.com.";

export const metadata: Metadata = {
  title,
  // For search results. Link previews keep the shorter one above.
  description:
    "Who made UseTretinoin.com, and the simple routine they currently use: cleanser, Tretinoin 0.05%, moisturizer, and mineral sunscreen.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    siteName: "UseTretinoin.com",
    title,
    description,
    images: [{ url: "/og-usetretinoin.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-usetretinoin.jpg"],
  },
};

export default function About() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative isolate flex min-h-svh items-center overflow-hidden">
          {/* Slanted panel behind the text. */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-1/2 -z-10 -mr-96 w-[200%] origin-top-right skew-x-[-30deg] bg-taupe-100/60 shadow-xl ring-1 ring-taupe-900/5 sm:-mr-80 lg:-mr-96 dark:bg-taupe-900/50 dark:ring-white/5"
          />
          <div className="mx-auto w-full max-w-7xl px-6 pt-32 pb-24 lg:px-8">
            <div className="mx-auto max-w-2xl lg:grid lg:max-w-none lg:grid-cols-2 lg:items-center lg:gap-x-16">
              <FadeInNow>
                <h1 className="text-5xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-7xl dark:text-zinc-100">
                  Who made this?
                </h1>
                <p className="mt-8 max-w-xl text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
                  My name is Anson. I&apos;m not a dermatologist, just someone
                  who spent years figuring out skincare the hard way. I hope
                  this site saves you some time and money. What I currently use
                  in my routine can be{" "}
                  <a
                    href="#my-routine"
                    className="underline decoration-sky-700/50 underline-offset-4 hover:decoration-sky-700 dark:decoration-sky-400/50 dark:hover:decoration-sky-400"
                  >
                    found below
                  </a>
                  .
                </p>
                <Link
                  href="/"
                  className="mt-8 inline-block text-lg font-semibold text-sky-700 hover:underline dark:text-sky-400"
                >
                  <span aria-hidden="true">&larr;</span> Back to the guide
                </Link>
              </FadeInNow>
              <FadeInNow
                delay={0.1}
                className="mt-12 w-full max-w-md lg:mt-0 lg:justify-self-end"
              >
                {/* The whole photo at its own 3:4 shape, never cropped. */}
                <Image
                  src="/images/about.jpg"
                  alt="The person who made this site, smiling and looking to the side"
                  width={1200}
                  height={1600}
                  priority
                  sizes="(min-width: 496px) 448px, 90vw"
                  className="h-auto w-full rounded-2xl shadow-lg outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
              </FadeInNow>
            </div>
          </div>
        </section>
        <MyRoutine />
      </main>
      <Footer />
    </>
  );
}
