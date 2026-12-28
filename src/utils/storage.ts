import type { ArchivedRun, CompanyState } from '../types/game';

const STORAGE_KEY = 'companysim_360m_archive_v1';

export function loadArchive(): ArchivedRun[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRunToArchive(state: CompanyState): ArchivedRun[] {
  if (!state.ending) return loadArchive();
  const current = loadArchive();
  if (current.some((r) => r.id === state.id)) {
    return current;
  }
  const entry: ArchivedRun = {
    id: state.id,
    playedAt: new Date().toISOString(),
    companyName: state.name,
    archetypeName: state.archetype.name,
    genre: state.archetype.genre,
    originName: state.origin.name,
    yearsSurvived: state.ending.yearsSurvived,
    quartersSurvived: state.ending.quartersSurvived,
    finalRevenue: state.ending.finalRevenue,
    peakRevenue: state.ending.peakRevenue,
    endingType: state.ending.type,
    endingTitle: state.ending.title,
    endingTone: state.ending.tone,
    percentileTop: state.ending.percentileTop,
  };
  const updated = [entry, ...current].slice(0, 100);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function clearArchive(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
