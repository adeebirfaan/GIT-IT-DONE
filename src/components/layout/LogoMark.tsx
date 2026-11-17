/**
 * The Git It Done mark: a terminal prompt in a rounded square.
 * Drawn from the brand icon so it stays crisp and takes the accent colour of each theme.
 */
export default function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="150 140 954 970"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="223" y="212" width="807" height="825" rx="108" strokeWidth="74" />
      <path d="M407 401 L500 503 L407 608" strokeWidth="76" />
      <path d="M585 695 H812" strokeWidth="76" />
    </svg>
  );
}
