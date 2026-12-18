/** A screenshot in a small browser frame. Links to the live demo when `href` is set. */
export default function Screenshot({
  src,
  alt,
  href,
  host,
  eager = false,
  className = '',
}: {
  src: string
  alt: string
  href?: string
  host?: string
  eager?: boolean
  className?: string
}) {
  const frame = (
    <figure className={`overflow-hidden rounded-xl border border-line bg-card ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-line bg-paper/60 px-3 py-2">
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
        {host && <span className="ml-2 truncate font-mono text-[10.5px] text-muted">{host}</span>}
      </div>
      <img src={src} alt={alt} width={1200} height={750} loading={eager ? 'eager' : 'lazy'} decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
    </figure>
  )
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="block transition hover:opacity-95">
      {frame}
    </a>
  ) : (
    frame
  )
}

/** "https://smogwatch.streamlit.app/" → "smogwatch.streamlit.app" */
export const hostOf = (url = '') => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
