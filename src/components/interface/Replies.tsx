export type Reply = { say: string; romanised: string; meaning: string };
/** Things you could say next. The round button plays one slowly; tapping the words says it. */
export function Replies({ items, title, disabled, same, onHear, onSay }: { items: Reply[]; title: string; disabled: boolean; same: boolean; onHear: (r: Reply) => void; onSay: (r: Reply) => void }) {
  if (!items.length) return null;
  return (
    <div className="mt-3"><p className="mb-1.5 text-sm font-semibold text-ink/75">{title}</p>
      <ul className={`-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-2 sm:grid ${['', '', 'sm:grid-cols-2', 'sm:grid-cols-3'][items.length]}`}>{items.map((r) => (
        <li key={r.say} className="flex w-[78%] shrink-0 items-start gap-2 rounded-2xl bg-white p-2 shadow-[0_4px_0_#dcbd86] sm:w-auto">
          <button onClick={() => onHear(r)} disabled={disabled} aria-label={`Hear ${r.romanised || r.say} slowly`} title="Hear it slowly" className="btn btn-main btn-tiny btn-round grid size-9 shrink-0 place-items-center text-xs">▶</button>
          <button onClick={() => onSay(r)} disabled={disabled} className="min-h-11 flex-1 text-left leading-snug disabled:opacity-55"><b className="block font-semibold">{r.say}</b>{r.romanised && <span className="block text-sm text-ink/75">{r.romanised}</span>}{!same && <span className="block text-sm text-teal">{r.meaning}</span>}</button>
        </li>))}</ul></div>
  );
}
