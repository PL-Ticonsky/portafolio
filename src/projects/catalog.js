function normalize(value) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function indexProjects(projects, cases, translate) {
  return projects.map(project => {
    const details = cases[project.id];
    const technologies = [...new Set([...(details?.technology || []), ...project.tags])];
    const fields = [project.name, details?.title, project.description].filter(Boolean);
    const text = normalize([...fields, ...fields.map(field => translate(field)), ...technologies].join(' '));
    return {project, details, technologies, text};
  });
}

export function filterProjects(entries, query, technology) {
  const words = normalize(query).trim().split(/\s+/);
  return entries.filter(entry =>
    (!technology || entry.technologies.includes(technology)) &&
    words.every(word => entry.text.includes(word))
  );
}
