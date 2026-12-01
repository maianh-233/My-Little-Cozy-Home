import { createStore, del, get, set } from 'idb-keyval'

/** Ảnh chụp lưu riêng khỏi bản lưu chính để bản lưu luôn nhẹ. */
let store: ReturnType<typeof createStore> | null = null
const db = () => (store ??= createStore('my-little-cozy-home-photos', 'photos'))

export async function putPhoto(id: string, blob: Blob): Promise<boolean> {
  try {
    await set(id, blob, db())
    return true
  } catch (err) {
    console.warn('[photo] Không lưu được ảnh', err)
    return false
  }
}

export async function getPhoto(id: string): Promise<Blob | null> {
  try {
    return ((await get(id, db())) as Blob | undefined) ?? null
  } catch {
    return null
  }
}

export async function deletePhoto(id: string): Promise<void> {
  try {
    await del(id, db())
  } catch {
    // Ảnh đã mất thì thôi.
  }
}
