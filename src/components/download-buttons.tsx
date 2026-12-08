import { DOWNLOAD_MAC_URL, DOWNLOAD_WINDOWS_URL } from '@/lib/site'
import { AppleIcon, WindowsIcon } from './icons'

const primary =
  'inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-fg px-5 text-[15px] font-semibold text-bg transition hover:opacity-90'
const secondary =
  'inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-line-strong bg-surface px-5 text-[15px] font-semibold text-fg transition hover:bg-surface-2'

export function DownloadButtons({ align = 'start' }: { align?: 'start' | 'center' }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${align === 'center' ? 'sm:justify-center' : ''}`}>
      <a href={DOWNLOAD_MAC_URL} className={primary} rel="noopener">
        <AppleIcon />
        Télécharger pour Mac
      </a>
      <a href={DOWNLOAD_WINDOWS_URL} className={secondary} rel="noopener">
        <WindowsIcon />
        Télécharger pour Windows
      </a>
    </div>
  )
}
