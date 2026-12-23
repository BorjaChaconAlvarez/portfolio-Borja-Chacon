import { EDUCATION, JOBS, PROJECTS, SKILLS, findProject, usedIn } from './content';
import { TEXTS } from './texts';

describe('contenido', () => {
  it('tiene los mismos textos en español y en inglés', () => {
    expect(Object.keys(TEXTS.en).sort()).toEqual(Object.keys(TEXTS.es).sort());
  });

  it('no deja ninguna traducción a medias', () => {
    const pairs = [
      ...PROJECTS.flatMap((p) => [p.summary, p.what, p.how, p.learned]),
      ...JOBS.flatMap((j) => [j.period, j.role, j.description]),
      ...EDUCATION.flatMap((e) => [e.period, e.name]),
      ...SKILLS.map((s) => s.name),
    ].filter((t) => t !== undefined);
    for (const text of pairs) {
      expect(text.es.trim()).not.toBe('');
      expect(text.en.trim()).not.toBe('');
    }
  });

  it('identifica cada proyecto con una clave única', () => {
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length);
  });

  it('encuentra un proyecto por su clave', () => {
    expect(findProject('cowmap')?.name).toBe('CowMap');
    expect(findProject('no-existe')).toBeUndefined();
  });
});

describe('usedIn', () => {
  it('reúne los trabajos y proyectos donde aparece una tecnología', () => {
    expect(usedIn('Java')).toEqual(['Econocom', 'Capgemini', 'CowMap', 'ZonaFit']);
  });

  it('no confunde un nombre con otro que lo contiene', () => {
    expect(usedIn('JavaScript')).toEqual([]);
  });

  it('admite nombres con símbolos', () => {
    expect(usedIn('GitLab CI/CD')).toEqual([]);
  });
});
