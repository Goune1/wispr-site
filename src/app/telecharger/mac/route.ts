import { getDownloadUrl } from '@/lib/releases'

export async function GET() {
  return Response.redirect(await getDownloadUrl('mac'), 302)
}
