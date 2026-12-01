import type { DownloadTarget, GameRegistryItem } from "../data/downloadRegistry";

export async function getBuildVersion(url: string, property: string): Promise<string | null> {
  try {
    // Ask for GitHub's raw file
    const response = await fetch(url, {
      next: { revalidate: 3600 } // Revalidate every hour
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status} al intentar leer el archivo.`);
    }

    // Extract text
    const textContent = await response.text();

    // Parse as JSON content
    const jsonData = JSON.parse(textContent);

    // Return property value, or null if it doesn't exist
    const trimmedData = jsonData[property]?.replace("Build: ", "")
    return trimmedData || null;

  } catch (error) {
    console.error("Error al obtener la versión de build:", error);
    return null;
  }
}

export async function getPatchReleaseDate(downloadUrl: string): Promise<string | null> {
  try {
    // RegEx to catch repo and tag if present
    const match = downloadUrl.match(/github\.com\/([^/]+\/[^/]+)\/releases\/(?:download\/([^/]+)|latest)/);
    
    if (!match) return null; // if not a valid GitHub format

    const repoPath = match[1]; // Ex: "AkiraArtuhaxis/The-Jackbox-Party-Pack-7-Spanish"
    const specificTag = match[2]; // Ex: "8.3-ES" (or undefined if "latest")

    // Build API url based on whether we have a specific tag or not
    let apiUrl = "";
    if (specificTag) {
      apiUrl = `https://api.github.com/repos/${repoPath}/releases/tags/${specificTag}`;
    } else {
      apiUrl = `https://api.github.com/repos/${repoPath}/releases/latest`;
    }

    // Make request to API
    // Optional token (GITHUB_TOKEN env var) raises the API limit from 60 to 5000 req/hour
    const headers: HeadersInit = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(apiUrl, {
      headers,
      next: { revalidate: 3600 } // Caché de 1 hora
    });

    if (!response.ok) return null;

    const data = await response.json();

    // Get date
    const rawDate = data.published_at;

    if (!rawDate) return null;

    // Format to DD/MM/YYYY
    const dateObj = new Date(rawDate);
    const formattedDate = new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(dateObj);

    return formattedDate;

  } catch (error) {
    console.error("Error al obtener la fecha del parche:", error);
    return null;
  }
}
export interface PatchInfo {
  version: string | null;
  date: string | null;
}

export type PatchedTarget = DownloadTarget & { patch: PatchInfo };
export type GameWithPatches = Omit<GameRegistryItem, "targets"> & { targets: PatchedTarget[] };

const NO_PATCH_INFO: PatchInfo = { version: null, date: null };

async function getPatchInfo({ link, version_file, version_property }: DownloadTarget): Promise<PatchInfo> {
  if (!link?.trim() || !version_file || !version_property) return NO_PATCH_INFO;
  const [version, date] = await Promise.all([
    getBuildVersion(version_file, version_property),
    getPatchReleaseDate(link),
  ]);
  return { version, date };
}

// Attaches version + release date to every target, fetched on the server (cached 1h by fetch)
// so visitors' browsers never call GitHub directly. All requests run in parallel.
export function withPatchInfo(registry: GameRegistryItem[]): Promise<GameWithPatches[]> {
  return Promise.all(
    registry.map(async (game) => ({
      ...game,
      targets: await Promise.all(
        game.targets.map(async (target) => ({ ...target, patch: await getPatchInfo(target) }))
      ),
    }))
  );
}
