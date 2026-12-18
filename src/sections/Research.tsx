import { useState } from 'react'
import Icon from '../components/Icon'
import ProjectCard, { spot } from '../components/ProjectCard'
import { hostOf } from '../components/Screenshot'
import { Reveal, Section } from '../components/Section'
import { areas, projects } from '../content/load'
import { splitTitle } from '../lib/title'

// Projects with a live demo, shown first so visitors can try them.
const live = projects.filter((p) => p.links.demo)

// Only areas that have at least one project are shown.
const usedAreas = areas
  .map((a) => ({ ...a, projects: projects.filter((p) => p.areas.includes(a.id)) }))
  .filter((a) => a.projects.length > 0)

export default function Research() {
  const [area, setArea] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  const filtered = area ? projects.filter((p) => p.areas.includes(area)) : projects
  const visible = showAll || area ? filtered : filtered.filter((p) => p.featured)
  const hiddenCount = filtered.length - visible.length
  const active = usedAreas.find((a) => a.id === area)

  const pick = (id: string | null) => {
    setArea(id)
    document.getElementById('project-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <Section
      id="research"
      title="Work I have built and shipped"
      intro="Shipped work across AI and software engineering. Try the live apps, pick an area to filter, or browse everything below."
    >
      {live.length > 0 && (
        <div className="mb-10">
          <p className="mb-4 flex items-center gap-2 font-mono text-xs tracking-wider text-muted uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            Try it live · {live.length} deployed app{live.length === 1 ? '' : 's'}
          </p>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {live.map((p) => {
              const { name, tagline } = splitTitle(p.title)
              return (
                <li key={p.slug} className="min-w-0">
                  <a
                    href={p.links.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerMove={spot}
                    className="spotlight group relative flex h-full items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 transition hover:-translate-y-0.5 hover:border-accent/60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium leading-tight">{name}</span>
                      <span className="block truncate text-[13px] text-muted">{tagline || hostOf(p.links.demo)}</span>
                    </span>
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-accent-ink">
                      <Icon name="external" className="size-3.5" />
                      <span className="sr-only">Open {name} live demo (new tab)</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <p className="mb-4 font-mono text-xs tracking-wider text-muted uppercase">Browse by area</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {usedAreas.map((a, i) => (
          <li key={a.id}>
            <Reveal delay={Math.min(i, 5) * 0.04} className="h-full">
              <button
                type="button"
                onClick={() => pick(area === a.id ? null : a.id)}
                aria-pressed={area === a.id}
                className={`flex h-full w-full flex-col rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 ${
                  area === a.id ? 'border-accent bg-accent-soft' : 'border-line bg-card hover:border-accent/50'
                }`}
              >
                <span className="flex w-full items-baseline justify-between gap-3">
                  <span className="font-serif text-lg leading-snug">{a.name}</span>
                  <span className="font-mono text-xs text-accent">{String(a.projects.length).padStart(2, '0')}</span>
                </span>
                <span className="mt-2 text-sm text-muted">{a.blurb}</span>
                <span className="mt-auto pt-4 font-mono text-[11px] leading-relaxed text-muted">
                  {a.projects.map((p) => splitTitle(p.title).name).join(' · ')}
                </span>
              </button>
            </Reveal>
          </li>
        ))}
      </ul>

      <div id="project-grid" className="mt-10 mb-6 flex scroll-mt-24 flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs tracking-wider text-muted uppercase">
          {active ? (
            <>
              {filtered.length} project{filtered.length === 1 ? '' : 's'} in <span className="text-accent">{active.name}</span>
            </>
          ) : (
            <>{showAll ? 'All projects' : 'Selected projects'}</>
          )}
        </p>
        {area && (
          <button type="button" onClick={() => setArea(null)} className="rounded-full border border-line px-3.5 py-1.5 text-sm transition hover:border-accent hover:text-accent">
            Show all areas ✕
          </button>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <Reveal key={`${area}-${p.slug}`} delay={Math.min(i, 5) * 0.05}>
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </div>

      {hiddenCount > 0 && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-accent hover:text-accent"
          >
            Show {hiddenCount} more project{hiddenCount > 1 ? 's' : ''}
          </button>
        </div>
      )}
    </Section>
  )
}
