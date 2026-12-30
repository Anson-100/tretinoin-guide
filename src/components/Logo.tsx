import { SparklesIcon } from "@heroicons/react/24/solid";

/** The SkincareStuff logo (navbar and footer). */
export default function Logo() {
  return (
    <span className="flex items-center text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
      <SparklesIcon
        aria-hidden="true"
        className="size-6 text-sky-600 dark:text-sky-400"
      />
      Skincare
      <span className="font-medium text-zinc-700 dark:text-zinc-300">
        Stuff
      </span>
    </span>
  );
}
