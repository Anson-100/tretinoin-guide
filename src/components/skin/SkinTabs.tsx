/** Underline tabs (like the navbar active link) in their own row above the picture. */
export default function SkinTabs<T extends string>({
  modes,
  mode,
  onSelect,
}: {
  modes: Record<T, { label: string }>;
  mode: T;
  onSelect: (mode: T) => void;
}) {
  return (
    <div role="group" aria-label="Skin type" className="flex gap-x-5">
      {(Object.keys(modes) as T[]).map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => onSelect(m)}
          aria-pressed={mode === m}
          className={`border-b-2 pb-0.5 text-base font-semibold whitespace-nowrap transition-colors hover:cursor-pointer ${
            mode === m
              ? "border-sky-600 text-zinc-900 dark:border-sky-500 dark:text-zinc-100"
              : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-200"
          }`}
        >
          {modes[m].label}
        </button>
      ))}
    </div>
  );
}