/// <reference lib="webworker" />
import { openDB } from 'idb'

const DB_NAME = 'buildwatch-offline'
const DB_VERSION = 1
const STORE_NAME = 'submissions'

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true })
      }
    },
  })
}

const sw = self as unknown as ServiceWorkerGlobalScope

sw.addEventListener('install', (event) => {
  sw.skipWaiting()
})

sw.addEventListener('activate', (event) => {
  event.waitUntil(sw.clients.claim())
})

// Listen for sync events
sw.addEventListener('sync', (event) => {
  if (event.tag === 'sync-submissions') {
    event.waitUntil(syncSubmissions())
  }
})

async function syncSubmissions() {
  const db = await getDB()
  const submissions = await db.getAll(STORE_NAME)

  for (const sub of submissions) {
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sub.data),
      })

      if (response.ok) {
        await db.delete(STORE_NAME, sub.id)
        console.log('[sw] Synced submission:', sub.id)
      }
    } catch (err) {
      console.error('[sw] Failed to sync submission:', sub.id, err)
      // Keep in DB for next retry
    }
  }
}
