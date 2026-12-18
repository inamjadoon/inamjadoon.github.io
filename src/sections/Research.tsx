import { useState } from 'react'
import Icon from '../components/Icon'
import ProjectCard from '../components/ProjectCard'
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
        <div className="mb-12">
          <p className="mb-4 flex items-center gap-2 font-mono text-xs tracking-wider text-muted uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            Try it live · {live.length} deployed app{live.length === 1 ? '' : 's'}
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {live.map((p, i) => {
              const { name, tagline } = splitTitle(p.title)
              return (
                <li key={p.slug}>
                  <Reveal delay={Math.min(i, 5) * 0.05} className="h-full">
                    <a
                      href={p.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card transition hover:-translate-y-0.5 hover:border-accent/60"
                    >
                      {p.image && (
                        <img
                          src={p.image}
                          alt={`Screenshot of the ${name} live demo`}
                          width={1200}
                          height={750}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[16/9] w-full border-b border-line object-cover object-top"
                        />
                      )}
                      <span className="flex flex-1 flex-col p-3 sm:p-4">
                        <span className="font-serif text-base leading-tight sm:text-lg">{name}</span>
                        {tagline && <span className="mt-1 hidden text-sm text-muted sm:line-clamp-2">{tagline}</span>}
                        <span className="mt-auto flex items-center justify-between gap-2 pt-3 font-mono text-[11px] text-muted">
                          <span className="hidden truncate sm:inline">{hostOf(p.links.demo)}</span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-accent">
                            Open <Icon name="external" className="size-3.5" />
                          </span>
                        </span>
                      </span>
                    </a>
                  </Reveal>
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
