import { useId } from "react";

/** The raised look of a button that is not pressed in. */
export const RAISED =
  "border-taupe-400 from-taupe-200 to-taupe-300 shadow-[inset_0_1px_0_rgb(255_255_255),inset_0_-2px_0_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.14),0_4px_8px_rgb(0_0_0/0.1)] hover:from-taupe-100 dark:border-taupe-600 dark:from-taupe-800 dark:to-taupe-900 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.4)] dark:hover:from-taupe-700";

type Props = {
  /** What is being picked, for screen readers */
  label: string;
  left: string;
  right: string;
  /** Which of the two is picked. */
  isRight: boolean;
  /** "sm" is as tall as a small Button, and narrow on phones. */
  size?: "sm" | "md";
  onChange: (isRight: boolean) => void;
};

/**
 * Picks one of two options. Two joined buttons: the picked one stays pressed
 * in, and the other one is raised and a little grayed out.
 */
export default function PairButtons({
  label,
  left,
  right,
  isRight,
  size = "md",
  onChange,
}: Props) {
  const name = useId();

  const side = (text: string, isRightSide: boolean) => {
    const isPicked = isRight === isRightSide;
    return (
      <label
        className={`flex cursor-pointer items-center justify-center border bg-linear-to-b whitespace-nowrap has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-sky-500 ${
          size === "sm" ? "px-2 py-1.5 sm:px-4" : "px-5 py-2.5"
        } ${isRightSide ? "rounded-r-lg" : "rounded-l-lg"} ${
          isPicked
            ? "border-taupe-700 from-taupe-700 to-taupe-600 text-white shadow-[inset_0_3px_5px_rgb(0_0_0/0.45)]"
            : `${RAISED} text-zinc-600 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200`
        }`}
      >
        <input
          type="radio"
          name={name}
          checked={isPicked}
          onChange={() => onChange(isRightSide)}
          className="sr-only"
        />
        {text}
      </label>
    );
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="relative inline-grid grid-cols-2 text-base font-semibold select-none"
    >
      {side(left, false)}
      {side(right, true)}
    </div>
  );
}
