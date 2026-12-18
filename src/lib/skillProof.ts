import { projects, skills } from '../content/load'
import type { Project } from '../content/schemas'

/**
 * Links each skill in content/skills.json to the projects that used it,
 * by matching the project's `tech` and `tags` lists (case-insensitive).
 * A skill only gets a count when a project really lists it, so nothing is invented.
 * Add an alias here when a project names a skill differently.
 */
const ALIASES: Record<string, string[]> = {
  'c / c++': ['c++', 'c'],
  sql: ['postgresql', 'mysql', 'sqlite'],
  'llm agents': ['llm agents', 'gemini function calling', 'tool calling'],
  'sentinel-2 remote sensing': ['sentinel-1/2', 'sentinel-2'],
  github: ['github actions'],
  'verilog hdl': ['verilog'],
}

const norm = (s: string) => s.trim().toLowerCase()

export function projectsFor(skill: string): Project[] {
  const names = new Set([norm(skill), ...(ALIASES[norm(skill)] ?? [])])
  return projects.filter((p) => [...p.tech, ...p.tags].some((t) => names.has(norm(t))))
}

export const skillGroups = skills.map((g) => ({
  group: g.group,
  items: g.items.map((name) => ({ name, projects: projectsFor(name) })),
}))

/** Skills used in the most projects (unique by name), for the "core strengths" row */
export const topSkills = (n: number) =>
  [...new Map(skillGroups.flatMap((g) => g.items).map((s) => [norm(s.name), s])).values()]
    .filter((s) => s.projects.length > 0)
    .sort((a, b) => b.projects.length - a.projects.length)
    .slice(0, n)
