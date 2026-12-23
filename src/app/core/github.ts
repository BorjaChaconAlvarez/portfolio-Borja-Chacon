import { GITHUB_USER } from './content';

/** Fecha del último cambio por repositorio. Vacío si GitHub falla o limita las peticiones. */
export async function lastUpdates(): Promise<Record<string, string>> {
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`,
    );
    if (!response.ok) return {};
    const repositories = (await response.json()) as { name: string; pushed_at: string }[];
    return Object.fromEntries(repositories.map((r) => [r.name, r.pushed_at]));
  } catch {
    return {};
  }
}
