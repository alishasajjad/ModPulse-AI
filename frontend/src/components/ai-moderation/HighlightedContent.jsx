export function HighlightedContent({ text, keywords = [] }) {
  if (!keywords.length) {
    return <p className="text-sm leading-relaxed text-pulse-silver">{text}</p>
  }

  const parts = text.split(/(\[[^\]]+\])/g)

  return (
    <p className="text-sm leading-relaxed text-pulse-silver">
      {parts.map((part, i) => {
        const match = part.match(/^\[([^\]]+)\]$/)
        if (match) {
          const word = match[1]
          const isToxic = keywords.some(
            (k) => k.toLowerCase() === word.toLowerCase(),
          )
          return (
            <mark
              key={i}
              className={
                isToxic
                  ? 'rounded bg-danger/25 px-0.5 font-medium text-danger'
                  : 'rounded bg-pulse-muted px-0.5 text-pulse-silver'
              }
            >
              {word}
            </mark>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </p>
  )
}
