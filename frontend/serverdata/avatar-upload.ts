/**
 * File upload utility.
 *
 *   1. POST the file to /upload (which has multer + Cloudinary) to
 *      receive a Cloudinary-hosted URL.
 *   2. Use that URL in profile, home-settings, etc.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api'

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem('bf_access_token')
  } catch {
    return null
  }
}

async function multipartFetch<T>(path: string, method: 'POST' | 'PUT', body: FormData): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    body,
    headers,
    credentials: 'include',
  })

  if (!res.ok) {
    let message = `Upload failed: ${res.status} ${res.statusText}`
    try {
      const err = await res.json()
      message = err?.message ?? message
    } catch { /* ignore */ }
    throw new Error(message)
  }

  const json = await res.json()
  return json as T
}

/**
 * Upload an avatar image file and return the Cloudinary URL.
 */
export async function uploadAvatarToCloudinary(file: File): Promise<string> {
  const fd = new FormData()
  fd.append('images', file)           // field name expected by POST /upload
  fd.append('title', 'Avatar upload') // title is optional; backend accepts null
  fd.append('category', 'avatars')

  const result = await multipartFetch<{ success: boolean; data: Array<{ imageUrl: string; publicId: string }> }>(
    '/upload',
    'POST',
    fd,
  )

  const url = result?.data?.[0]?.imageUrl
  if (!url) throw new Error('No image URL returned from upload.')
  return url
}

/**
 * Upload any image file (e.g. video thumbnail) to Cloudinary and return the URL.
 */
export async function uploadImageToCloudinary(file: File, category = 'thumbnails'): Promise<string> {
  const fd = new FormData()
  fd.append('images', file)
  fd.append('title', 'Thumbnail upload')
  fd.append('category', category)

  const result = await multipartFetch<{ success: boolean; data: Array<{ imageUrl: string; publicId: string }> }>(
    '/upload',
    'POST',
    fd,
  )

  const url = result?.data?.[0]?.imageUrl
  if (!url) throw new Error('No image URL returned from upload.')
  return url
}
