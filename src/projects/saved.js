export function createSavedProjects(ids, getStorage = () => localStorage) {
  const key = 'ticonsky.saved';
  const saved = new Set();
  const valid = new Set(ids);
  try {
    const values = JSON.parse(getStorage().getItem(key));
    if (Array.isArray(values)) {
      for (const id of values) if (valid.has(id)) saved.add(id);
    }
  } catch { /* Use an in-memory collection if storage is unavailable. */ }
  return {
    has: id => saved.has(id),
    get size() { return saved.size; },
    toggle(id) {
      if (!valid.has(id)) return false;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try { getStorage().setItem(key, JSON.stringify([...saved])); } catch { /* Session only. */ }
      return saved.has(id);
    },
  };
}
