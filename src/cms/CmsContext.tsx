import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { CmsData } from './cmsTypes'
import { getDefaultCmsData, mergeCmsData } from './cmsTypes'
import buildTimeOverrides from '../data/cmsOverrides.json'

const STORAGE_KEY = 'pjp_cms_data_v3'
const ADMIN_AUTH_KEY = 'pjp_admin_logged_in_v1'
const ADMIN_PIN_KEY = 'pjp_admin_pin_v1'

export interface UploadedImageInfo {
  url: string
  width: number
  height: number
  filename: string
}

interface CmsContextValue {
  data: CmsData
  saveState: 'idle' | 'saving' | 'saved' | 'error'
  lastSavedMessage: string
  isAdminAuthenticated: boolean
  updateCms: (updater: (prev: CmsData) => CmsData) => Promise<void>
  resetCms: () => Promise<void>
  uploadImage: (file: File) => Promise<UploadedImageInfo>
  deleteUploadedImage: (url: string) => Promise<void>
  buildWhatsAppUrl: (message?: string) => string
  loginAdmin: (pin: string) => boolean
  logoutAdmin: () => void
  changeAdminPin: (newPin: string) => void
  getAdminPin: () => string
}

const CmsContext = createContext<CmsContextValue | null>(null)

function readImageFileAsDataUrl(file: File): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'))
    reader.onload = () => {
      const dataUrl = String(reader.result || '')
      const img = new Image()
      img.onload = () => {
        resolve({
          dataUrl,
          width: img.naturalWidth || 1200,
          height: img.naturalHeight || 900,
        })
      }
      img.onerror = () => {
        resolve({ dataUrl, width: 1200, height: 900 })
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

function compressImageDataUrl(dataUrl: string, maxWidth = 1400, quality = 0.84): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      let width = img.naturalWidth || 1200
      let height = img.naturalHeight || 900
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width)
        width = maxWidth
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve({ dataUrl, width, height })
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      const compressed = canvas.toDataURL('image/webp', quality)
      resolve({
        dataUrl: compressed.startsWith('data:image/webp') ? compressed : canvas.toDataURL('image/jpeg', quality),
        width,
        height,
      })
    }
    img.onerror = () => resolve({ dataUrl, width: 1200, height: 900 })
    img.src = dataUrl
  })
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<CmsData>(() =>
    mergeCmsData(buildTimeOverrides as Partial<CmsData>),
  )
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [lastSavedMessage, setLastSavedMessage] = useState('Data sinkron')
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true'
  })

  // Load latest data from server API or localStorage on mount
  useEffect(() => {
    let active = true

    const loadInitial = async () => {
      try {
        const res = await fetch('/api/cms', { headers: { Accept: 'application/json' } })
        const contentType = res.headers.get('content-type') || ''
        if (res.ok && contentType.includes('application/json')) {
          const json = (await res.json()) as { ok?: boolean; data?: Partial<CmsData> }
          if (active && json?.ok && json.data && Object.keys(json.data).length > 0) {
            const merged = mergeCmsData(json.data)
            setData(merged)
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
            } catch {
              // ignore quota errors
            }
            return
          }
        }
      } catch {
        // Fallback to buildTimeOverrides / localStorage if /api/cms is not running (e.g. on Vercel)
      }

      try {
        const localRaw = window.localStorage.getItem(STORAGE_KEY)
        if (active && localRaw) {
          const parsed = JSON.parse(localRaw) as Partial<CmsData>
          const buildUpdatedAt = (buildTimeOverrides as Partial<CmsData>)?.updatedAt || ''
          const localUpdatedAt = parsed?.updatedAt || ''
          // Only override build-time data if local browser edits are newer than the deployed cmsOverrides.json
          if (!buildUpdatedAt || localUpdatedAt >= buildUpdatedAt) {
            setData(mergeCmsData(parsed))
          } else {
            const latestBuildData = mergeCmsData(buildTimeOverrides as Partial<CmsData>)
            setData(latestBuildData)
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(latestBuildData))
          }
        }
      } catch {
        // ignore parse errors
      }
    }

    loadInitial()

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          setData(mergeCmsData(JSON.parse(event.newValue)))
        } catch {
          // ignore
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      active = false
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const persistCms = useCallback(async (nextData: CmsData) => {
    setSaveState('saving')
    setLastSavedMessage('Menyimpan perubahan...')

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
    } catch {
      // localStorage quota exceeded, server persistence still runs
    }

    try {
      const response = await fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextData),
      })
      if (response.ok) {
        setSaveState('saved')
        setLastSavedMessage('Tersimpan di server & browser')
        return
      }
    } catch {
      // Offline / static host fallback
    }

    setSaveState('saved')
    setLastSavedMessage('Tersimpan di penyimpanan browser')
  }, [])

  // Always keep the latest data in a ref so updates can be computed synchronously
  const dataRef = useRef(data)
  useEffect(() => {
    dataRef.current = data
  }, [data])

  const persistTimer = useRef<number | null>(null)
  const pendingResolvers = useRef<Array<() => void>>([])

  const updateCms = useCallback(
    (updater: (prev: CmsData) => CmsData) => {
      const next: CmsData = {
        ...updater(dataRef.current),
        updatedAt: new Date().toISOString(),
      }
      dataRef.current = next
      setData(next)
      setSaveState('saving')
      setLastSavedMessage('Menyimpan perubahan...')

      // Debounce saves so typing in text fields doesn't hit the server on every keystroke
      return new Promise<void>(resolve => {
        pendingResolvers.current.push(resolve)
        if (persistTimer.current !== null) window.clearTimeout(persistTimer.current)
        persistTimer.current = window.setTimeout(async () => {
          persistTimer.current = null
          const resolvers = pendingResolvers.current
          pendingResolvers.current = []
          await persistCms(dataRef.current)
          resolvers.forEach(fn => fn())
        }, 450)
      })
    },
    [persistCms],
  )

  const resetCms = useCallback(async () => {
    const defaults = getDefaultCmsData()
    if (persistTimer.current !== null) {
      window.clearTimeout(persistTimer.current)
      persistTimer.current = null
    }
    dataRef.current = defaults
    setData(defaults)
    setSaveState('saving')
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    try {
      await fetch('/api/cms', { method: 'DELETE' })
    } catch {
      // ignore
    }
    setSaveState('saved')
    setLastSavedMessage('Dikembalikan ke data bawaan')
  }, [])

  const uploadImage = useCallback(async (file: File): Promise<UploadedImageInfo> => {
    const raw = await readImageFileAsDataUrl(file)
    const compressed = await compressImageDataUrl(raw.dataUrl, 1600, 0.86)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          dataUrl: compressed.dataUrl,
        }),
      })
      if (response.ok) {
        const result = (await response.json()) as { ok?: boolean; url?: string }
        if (result.ok && result.url) {
          return {
            url: result.url,
            width: compressed.width,
            height: compressed.height,
            filename: file.name,
          }
        }
      }
    } catch {
      // Fallback to dataURL when running without dev server
    }

    return {
      url: compressed.dataUrl,
      width: compressed.width,
      height: compressed.height,
      filename: file.name,
    }
  }, [])

  const deleteUploadedImage = useCallback(async (url: string) => {
    if (!url.startsWith('/assets/uploads/')) return
    try {
      await fetch('/api/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
    } catch {
      // ignore
    }
  }, [])

  const buildWhatsAppUrl = useCallback(
    (message = '') => {
      let cleanNumber = data.contact.whatsappNumber.replace(/[^0-9]/g, '') || '6288221189557'
      if (cleanNumber.startsWith('0')) {
        cleanNumber = '62' + cleanNumber.slice(1)
      }
      const base = `https://wa.me/${cleanNumber}`
      return message ? `${base}?text=${encodeURIComponent(message)}` : base
    },
    [data.contact.whatsappNumber],
  )

  const getAdminPin = useCallback(() => {
    if (typeof window === 'undefined') return 'admin123'
    return window.localStorage.getItem(ADMIN_PIN_KEY) || 'admin123'
  }, [])

  const loginAdmin = useCallback(
    (pin: string) => {
      const expected = getAdminPin()
      if (pin.trim() === expected) {
        setIsAdminAuthenticated(true)
        try {
          window.sessionStorage.setItem(ADMIN_AUTH_KEY, 'true')
        } catch {
          // ignore
        }
        return true
      }
      return false
    },
    [getAdminPin],
  )

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false)
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_KEY)
    } catch {
      // ignore
    }
  }, [])

  const changeAdminPin = useCallback((newPin: string) => {
    const cleaned = newPin.trim()
    if (!cleaned) return
    try {
      window.localStorage.setItem(ADMIN_PIN_KEY, cleaned)
    } catch {
      // ignore
    }
  }, [])

  const value = useMemo<CmsContextValue>(
    () => ({
      data,
      saveState,
      lastSavedMessage,
      isAdminAuthenticated,
      updateCms,
      resetCms,
      uploadImage,
      deleteUploadedImage,
      buildWhatsAppUrl,
      loginAdmin,
      logoutAdmin,
      changeAdminPin,
      getAdminPin,
    }),
    [
      data,
      saveState,
      lastSavedMessage,
      isAdminAuthenticated,
      updateCms,
      resetCms,
      uploadImage,
      deleteUploadedImage,
      buildWhatsAppUrl,
      loginAdmin,
      logoutAdmin,
      changeAdminPin,
      getAdminPin,
    ],
  )

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext)
  if (!ctx) {
    throw new Error('useCms must be used inside a CmsProvider')
  }
  return ctx
}
