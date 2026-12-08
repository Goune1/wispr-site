import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { SITE_NAME } from '@/lib/site'

export const alt = `${SITE_NAME} : écoute ton cours, on s’occupe des notes.`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), 'public/logo.png'))
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#0f0f0f', color: '#ececec' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 36, fontWeight: 600 }}>
          <img src={logoSrc} width={64} height={64} style={{ borderRadius: 14 }} alt="" />
          {SITE_NAME}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 78, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>Écoute ton cours.</div>
          <div style={{ fontSize: 78, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05, color: '#a3a3a3' }}>On s’occupe des notes.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, color: '#a3a3a3' }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: '#e5484d' }} />
          Cours rédigé et fiche de révision · Mac et Windows
        </div>
      </div>
    ),
    size
  )
}
