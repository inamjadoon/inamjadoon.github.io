import { useState } from 'react'
import { Link } from 'react-router'
import { Reveal, Section } from '../components/Section'
import { skillGroups, topSkills } from '../lib/skillProof'
import { splitTitle } from '../lib/title'

/**
 * Skills with proof: each skill shows how many projects used it.
 * Selecting a skill lists those projects as links. Counts come from project
 * `tech`/`tags` (see src/lib/skillProof.ts), so they are never invented.
 */
export default function Skills() {
  const [open, setOpen] = useState<string | null>(null)
  const core = topSkills(3)

  return (
    <Section
      id="skills"
      title="Skills, with the projects that prove them"
      intro="The number beside a skill is how many of my projects use it. Select a skill to see them."
    >
      {core.length > 0 && (
        <Reveal className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-mono text-xs tracking-wider text-muted uppercase">Most used</span>
          {core.map((s) => (
            <span key={s.name} className="inline-flex items-baseline gap-2 rounded-full border border-accent/40 bg-accent-soft px-3.5 py-1.5">
              <span className="font-medium">{s.name}</span>
              <span className="font-mono text-xs text-accent">{s.projects.length} projects</span>
            </span>
          ))}
        </Reveal>
      )}

      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((g, i) => {
          const selected = g.items.find((s) => `${g.group}/${s.name}` === open)
          return (
            <Reveal
              key={g.group}
              delay={Math.min(i, 5) * 0.04}
              // Let the last card fill the row so no empty cell shows.
              className={`bg-card p-6 ${
                i === skillGroups.length - 1
                  ? `${skillGroups.length % 2 === 1 ? 'sm:col-span-2' : ''} ${skillGroups.length % 3 === 2 ? 'lg:col-span-2' : skillGroups.length % 3 === 1 ? 'lg:col-span-3' : 'lg:col-span-1'}`
                  : ''
              }`}
            >
              <h3 className="mb-3 font-mono text-xs tracking-wider text-accent uppercase">{g.group}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {g.items.map((s) => {
                  const key = `${g.group}/${s.name}`
                  const n = s.projects.length
                  if (n === 0)
                    return (
                      <li key={s.name} className="rounded-full border border-transparent px-2.5 py-1 text-[15px]">
                        {s.name}
                      </li>
                    )
                  const active = open === key
                  return (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-expanded={active}
                        aria-controls={`proof-${i}`}
                        onClick={() => setOpen(active ? null : key)}
                        className={`inline-flex items-baseline gap-1.5 rounded-full border px-2.5 py-1 text-[15px] transition ${
                          active ? 'border-accent bg-accent-soft text-ink' : 'border-line hover:border-accent/60'
                        }`}
                      >
                        {s.name}
                        <span className="font-mono text-[11px] text-accent" aria-label={`${n} project${n === 1 ? '' : 's'}`}>
                          {n}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div id={`proof-${i}`} aria-live="polite">
                {selected && (
                  <p className="mt-4 border-t border-line pt-3 text-sm text-muted">
                    <span className="font-mono text-[11px] uppercase">{selected.name} used in: </span>
                    {selected.projects.map((p, j) => (
                      <span key={p.slug}>
                        {j > 0 && <span className="text-line"> · </span>}
                        <Link to={`/projects/${p.slug}`} className="text-accent hover:underline">
                          {splitTitle(p.title).name}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </Reveal>
          )
        })}
      </div>
    </Section>
  )
}
