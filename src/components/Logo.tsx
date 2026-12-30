import { SparklesIcon } from "@heroicons/react/24/solid";

/** The SkincareStuff logo: navbar size by default, `large` for the footer. */
export default function Logo({ large = false }: { large?: boolean }) {
  return (
    <span
      className={`flex items-center font-bold tracking-tight text-zinc-900 dark:text-zinc-100 ${large ? "text-4xl sm:text-[3.5rem]" : "text-lg"}`}
    >
      <SparklesIcon
        aria-hidden="true"
        className={`text-sky-600 dark:text-sky-400 ${large ? "size-11 sm:size-17" : "size-6"}`}
      />
      Skincare
      <span className="font-medium text-zinc-700 dark:text-zinc-300">
        Stuff
      </span>
    </span>
  );
}
