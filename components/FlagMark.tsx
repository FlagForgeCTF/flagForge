/** The site's one status mark: a filled flag when solved, its outline when not. Pair it with text. */
const FlagMark = ({ raised, className = "h-5 w-5" }: { raised: boolean; className?: string }) => (
  <svg viewBox="0 0 20 20" className={`shrink-0 ${className}`} fill="none" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M4.5 2v16" className={raised ? "stroke-gray-50" : "stroke-gray-500"} />
    <path d="M5 2.75h12L14.5 6.5l2.5 3.75H5" className={raised ? "fill-amber-400 stroke-amber-400" : "stroke-gray-500"} />
  </svg>
);

export default FlagMark;
