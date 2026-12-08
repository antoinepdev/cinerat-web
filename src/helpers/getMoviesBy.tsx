import movies from '../movies.json';

export function getMoviesBy({ sort_by = 'popularity' } = { sort_by: 'popularity'}) {
  const sorted = [...movies];
  if (sort_by === 'year') {
    sorted.sort((a, b) => b.year - a.year);
  } else if (sort_by === 'title') {
    sorted.sort((a, b) => {
      const titleA = (a.title_lat || a.title_cas || a.title_en).toLowerCase();
      const titleB = (b.title_lat || b.title_cas || b.title_en).toLowerCase();
      return titleA.localeCompare(titleB);
    });
  } else if (sort_by === 'popularity') {
    sorted.sort((a, b) => b.popularity - a.popularity);
  } else {
    sorted.sort((a, b) => b.id - a.id);
  }
  return sorted;
}

export function getLatestCatalogVersion() {
  return movies.reduce((max, movie) => Math.max(max, movie.catalog_version ?? 0), 0);
}

export function getLatestUpdateMovies() {
  const latestVersion = getLatestCatalogVersion();
  return getMoviesByVersion(latestVersion);
}

export interface CatalogVersion {
  version: number;
  count: number;
}

/** Versiones publicadas (con al menos una película), de la más reciente a la más antigua. */
export function getCatalogVersions(): CatalogVersion[] {
  const counts = new Map<number, number>();

  for (const movie of movies) {
    const version = movie.catalog_version ?? 0;
    counts.set(version, (counts.get(version) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([version, count]) => ({ version, count }))
    .sort((a, b) => b.version - a.version);
}

/** Películas añadidas en una actualización concreta. */
export function getMoviesByVersion(version: number) {
  return getMoviesBy().filter((movie) => (movie.catalog_version ?? 0) === version);
}