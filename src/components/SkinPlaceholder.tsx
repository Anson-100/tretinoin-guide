/**
 * Empty drawing with the same shape as the real one. The server sends this
 * instead of thousands of skin cells, which kept the page's HTML over 600 KB
 * (link previews can give up on pages that big). The browser swaps in the real
 * drawing as soon as it knows the screen size, and nothing moves.
 */
export default function SkinPlaceholder({ w, h }: { w: number; h: number }) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="block w-full"
      aria-hidden="true"
    />
  );
}
