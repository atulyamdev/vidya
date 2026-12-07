/** A row of stars for a round: gold = first try, silver = got there, pale = to come. */
export function Stars({ total, results, current, big }: { total: number; results: boolean[]; current: number; big?: boolean }) {
  return (
    <div className={`round-stars ${big ? 'is-big' : ''}`} aria-label={`${results.filter(Boolean).length} gold stars`}>
      {Array.from({ length: total }, (_, k) => (
        <span key={k} className={k < results.length ? (results[k] ? 'is-gold' : 'is-silver') : k === current ? 'is-now' : ''} aria-hidden>
          ★
        </span>
      ))}
    </div>
  );
}
