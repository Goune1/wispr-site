import { cacheLife } from 'next/cache'
import { GITHUB_REPO, GITHUB_RELEASES_URL } from './site'

export type Platform = 'mac' | 'windows'

interface ReleaseAsset {
  name: string
  browser_download_url: string
}

// Noms produits par electron-builder : FAC-Transcript-<version>-<arch>.<ext>.
// La version change à chaque release, d'où la recherche par extension plutôt qu'un lien fixe.
const MATCHERS: Record<Platform, (name: string) => boolean> = {
  mac: (name) => name.endsWith('.dmg'),
  windows: (name) => name.endsWith('.exe') // exclut le .exe.blockmap
}

// Dernière release publiée (hors brouillons et pré-versions), relue toutes les quelques minutes.
async function getLatestAssets(): Promise<ReleaseAsset[] | null> {
  'use cache'
  cacheLife('minutes')

  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        // Facultatif : relève la limite de 60 requêtes/heure de l'API anonyme.
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
      }
    })
    if (!res.ok) return null
    const release = (await res.json()) as { assets?: ReleaseAsset[] }
    return release.assets ?? []
  } catch {
    return null
  }
}

// URL directe du fichier d'installation ; à défaut, la page de la dernière release.
export async function getDownloadUrl(platform: Platform): Promise<string> {
  const assets = await getLatestAssets()
  const asset = assets?.find((a) => MATCHERS[platform](a.name))
  return asset?.browser_download_url ?? GITHUB_RELEASES_URL
}
