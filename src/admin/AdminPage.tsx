import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  ExternalLink,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Lock,
  LogOut,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react'
import { useCms } from '../cms/CmsContext'
import type { CmsData, CmsServiceItem } from '../cms/cmsTypes'
import { DEFAULT_SITE_CONTENT, mergeCmsData } from '../cms/cmsTypes'
import type { ProjectPhoto } from '../data/projectGallery'
import { SERVICE_ILLUSTRATIONS } from '../data/serviceIllustrations'
import './admin.css'

type AdminTab = 'galeri' | 'visual-beranda' | 'layanan' | 'konten' | 'kontak'

export const AdminPage: React.FC = () => {
  const {
    data,
    saveState,
    lastSavedMessage,
    isAdminAuthenticated,
    updateCms,
    resetCms,
    uploadImage,
    deleteUploadedImage,
    loginAdmin,
    logoutAdmin,
    changeAdminPin,
  } = useCms()

  const [pinInput, setPinInput] = useState('')
  const [loginError, setLoginError] = useState('')
  const [activeTab, setActiveTab] = useState<AdminTab>('galeri')
  const [toast, setToast] = useState<string | null>(null)

  // Gallery tab state
  const [filterService, setFilterService] = useState<string>('semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(24)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)

  // New photo upload state
  const [newPhotoServiceId, setNewPhotoServiceId] = useState<string>(data.services[0]?.id || 'asphalt-hotmix')
  const [newPhotoTitle, setNewPhotoTitle] = useState('')
  const [newPhotoCaption, setNewPhotoCaption] = useState('Foto dokumentasi kegiatan lapangan.')
  const [newPhotoUrlInput, setNewPhotoUrlInput] = useState('')

  // Replace single photo ref
  const replacePhotoInputRef = useRef<HTMLInputElement>(null)
  const [replacingPhotoId, setReplacingPhotoId] = useState<string | null>(null)

  // Import JSON ref
  const importJsonInputRef = useRef<HTMLInputElement>(null)

  // New PIN change state
  const [newPin, setNewPin] = useState('')

  useEffect(() => {
    document.title = 'Panel Admin |  CAMAR CERMELANG'
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast(current => (current === msg ? null : current))
    }, 3200)
  }

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault()
    if (loginAdmin(pinInput)) {
      setLoginError('')
      setPinInput('')
    } else {
      setLoginError('')
    }
  }

  // Filtered photos for Gallery management
  const filteredPhotos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return data.photos.filter(photo => {
      const matchService = filterService === 'semua' || photo.serviceId === filterService
      if (!matchService) return false
      if (!query) return true
      return (
        photo.title.toLowerCase().includes(query) ||
        photo.id.toLowerCase().includes(query) ||
        photo.caption.toLowerCase().includes(query) ||
        photo.alt.toLowerCase().includes(query)
      )
    })
  }, [data.photos, filterService, searchQuery])

  const visiblePhotos = useMemo(
    () => filteredPhotos.slice(0, pageSize),
    [filteredPhotos, pageSize],
  )

  // Handle Multi-file Upload for New Photos
  const handleUploadNewPhotos = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    try {
      const uploadedItems: ProjectPhoto[] = []
      const baseCount = data.photos.length + 1

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const uploaded = await uploadImage(file)
        const num = String(baseCount + i).padStart(3, '0')
        const cleanFileTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ')
        const title = newPhotoTitle.trim()
          ? (files.length > 1 ? `${newPhotoTitle.trim()} ${i + 1}` : newPhotoTitle.trim())
          : `Dokumentasi lapangan ${num}`

        uploadedItems.push({
          id: `foto-${Date.now()}-${i + 1}`,
          serviceId: newPhotoServiceId,
          title,
          image: uploaded.url,
          width: uploaded.width,
          height: uploaded.height,
          alt: `${title} - ${cleanFileTitle}`,
          caption: newPhotoCaption.trim() || 'Foto dokumentasi kegiatan lapangan.',
        })
      }

      await updateCms(prev => ({
        ...prev,
        photos: [...uploadedItems, ...prev.photos],
      }))

      setNewPhotoTitle('')
      showToast(`Berhasil menambahkan ${uploadedItems.length} foto baru ke galeri!`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal mengunggah foto.')
    } finally {
      setIsUploading(false)
      event.target.value = ''
    }
  }

  // Add photo by URL
  const handleAddPhotoByUrl = async (event: React.FormEvent) => {
    event.preventDefault()
    const url = newPhotoUrlInput.trim()
    if (!url) return

    const num = String(data.photos.length + 1).padStart(3, '0')
    const title = newPhotoTitle.trim() || `Dokumentasi lapangan ${num}`
    const newPhoto: ProjectPhoto = {
      id: `foto-${Date.now()}`,
      serviceId: newPhotoServiceId,
      title,
      image: url,
      width: 1400,
      height: 1050,
      alt: title,
      caption: newPhotoCaption.trim() || 'Foto dokumentasi kegiatan lapangan.',
    }

    await updateCms(prev => ({
      ...prev,
      photos: [newPhoto, ...prev.photos],
    }))

    setNewPhotoUrlInput('')
    setNewPhotoTitle('')
    showToast('Foto dari URL berhasil ditambahkan!')
  }

  // Trigger replacing an existing photo's image file
  const triggerReplacePhoto = (photoId: string) => {
    setReplacingPhotoId(photoId)
    replacePhotoInputRef.current?.click()
  }

  const handleReplacePhotoFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !replacingPhotoId) return

    setIsUploading(true)
    try {
      const uploaded = await uploadImage(file)
      const targetId = replacingPhotoId
      const oldPhoto = data.photos.find(p => p.id === targetId)

      await updateCms(prev => ({
        ...prev,
        photos: prev.photos.map(photo =>
          photo.id === targetId
            ? {
              ...photo,
              image: uploaded.url,
              width: uploaded.width,
              height: uploaded.height,
            }
            : photo,
        ),
      }))

      if (oldPhoto && oldPhoto.image.startsWith('/assets/uploads/')) {
        await deleteUploadedImage(oldPhoto.image)
      }
      showToast('Gambar foto berhasil diganti!')
    } catch {
      showToast('Gagal mengganti file foto.')
    } finally {
      setIsUploading(false)
      setReplacingPhotoId(null)
      event.target.value = ''
    }
  }

  // Update photo metadata (title, serviceId, caption, alt)
  const handleUpdatePhotoField = async (
    photoId: string,
    field: keyof ProjectPhoto,
    value: string,
  ) => {
    await updateCms(prev => ({
      ...prev,
      photos: prev.photos.map(photo =>
        photo.id === photoId ? { ...photo, [field]: value } : photo,
      ),
    }))
  }

  // Delete single photo
  const handleDeletePhoto = async (photo: ProjectPhoto) => {
    if (!window.confirm(`Hapus foto "${photo.title}" (${photo.id}) dari galeri?`)) return
    await updateCms(prev => ({
      ...prev,
      photos: prev.photos.filter(item => item.id !== photo.id),
    }))
    if (photo.image.startsWith('/assets/uploads/')) {
      await deleteUploadedImage(photo.image)
    }
    setSelectedIds(prev => prev.filter(id => id !== photo.id))
    showToast(`Foto "${photo.title}" berhasil dihapus.`)
  }

  // Bulk delete selected photos
  const handleBulkDeletePhotos = async () => {
    if (selectedIds.length === 0) return
    if (!window.confirm(`Hapus ${selectedIds.length} foto yang dipilih?`)) return

    const toDelete = data.photos.filter(p => selectedIds.includes(p.id))
    await updateCms(prev => ({
      ...prev,
      photos: prev.photos.filter(item => !selectedIds.includes(item.id)),
    }))
    for (const photo of toDelete) {
      if (photo.image.startsWith('/assets/uploads/')) {
        await deleteUploadedImage(photo.image)
      }
    }
    const count = selectedIds.length
    setSelectedIds([])
    showToast(`${count} foto berhasil dihapus.`)
  }

  // Bulk move category
  const handleBulkMoveCategory = async (targetServiceId: string) => {
    if (!targetServiceId || selectedIds.length === 0) return
    await updateCms(prev => ({
      ...prev,
      photos: prev.photos.map(item =>
        selectedIds.includes(item.id) ? { ...item, serviceId: targetServiceId } : item,
      ),
    }))
    showToast(`${selectedIds.length} foto dipindahkan ke kategori baru.`)
    setSelectedIds([])
  }

  // Move photo order (up / top)
  const handleMovePhoto = async (photoId: string, direction: 'up' | 'down' | 'top') => {
    await updateCms(prev => {
      const list = [...prev.photos]
      const index = list.findIndex(p => p.id === photoId)
      if (index === -1) return prev
      if (direction === 'top') {
        const [item] = list.splice(index, 1)
        list.unshift(item)
      } else if (direction === 'up' && index > 0) {
        ;[list[index - 1], list[index]] = [list[index], list[index - 1]]
      } else if (direction === 'down' && index < list.length - 1) {
        ;[list[index + 1], list[index]] = [list[index], list[index + 1]]
      }
      return { ...prev, photos: list }
    })
  }

  // Export JSON backup
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pjp-cms-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('File cadangan JSON berhasil diunduh.')
  }

  // Import JSON backup
  const handleImportJson = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as Partial<CmsData>
      const merged = mergeCmsData(parsed)
      await updateCms(() => merged)
      showToast('Data JSON berhasil diimpor!')
    } catch {
      showToast('File JSON tidak valid.')
    } finally {
      event.target.value = ''
    }
  }

  if (!isAdminAuthenticated) {
    return (
      <div className="pjp-admin-login">
        <div className="pjp-admin-login__card">
          <span className="pjp-admin-login__kicker">CAMAR CERMELANG / Admin</span>
          <h1>Masuk Panel Admin</h1>
          <p>Kelola galeri foto, gambar beranda, daftar layanan, teks halaman, dan kontak WhatsApp secara dinamis.</p>
          <div className="pjp-admin-login__hint">
          </div>
          {loginError && <div className="pjp-admin-login__error" role="alert">{loginError}</div>}
          <form onSubmit={handleLogin}>
            <div className="pjp-field" style={{ marginBottom: 16 }}>
              <label htmlFor="admin-pin" style={{ color: '#f6f4ef' }}>PIN / Kata Sandi Admin</label>
              <input
                id="admin-pin"
                type="password"
                value={pinInput}
                onChange={e => setPinInput(e.target.value)}
                placeholder="Masukkan PIN admin..."
                autoFocus
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="pjp-btn pjp-btn--primary" style={{ flex: 1 }}>
                <Lock size={16} /> Masuk Admin
              </button>
              <a href="/" className="pjp-btn pjp-btn--ghost-light">
                Kembali ke Web
              </a>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="pjp-admin">
      {/* Hidden file inputs */}
      <input
        ref={replacePhotoInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleReplacePhotoFile}
      />
      <input
        ref={importJsonInputRef}
        type="file"
        accept="application/json"
        style={{ display: 'none' }}
        onChange={handleImportJson}
      />

      {/* Topbar */}
      <header className="pjp-admin-topbar">
        <div className="pjp-admin-topbar__inner">
          <div className="pjp-admin-brand">
            <span className="pjp-admin-brand__badge">Admin CV</span>
            <span className="pjp-admin-brand__title">


            </span>
            <span className="pjp-admin-status" role="status">
              <span
                className={
                  'pjp-admin-status__dot' +
                  (saveState === 'saving' ? ' pjp-admin-status__dot--saving' : '')
                }
              />
              {lastSavedMessage}
            </span>
          </div>

          <div className="pjp-admin-topbar__actions">
            <a href="/" className="pjp-btn pjp-btn--ghost-light pjp-btn--sm">
              Lihat Beranda <ExternalLink size={14} />
            </a>
            <a href="/galeri-proyek" className="pjp-btn pjp-btn--ghost-light pjp-btn--sm">
              Lihat Galeri <ExternalLink size={14} />
            </a>
            <button
              type="button"
              className="pjp-btn pjp-btn--ghost-light pjp-btn--sm"
              onClick={handleExportJson}
              title="Unduh cadangan data JSON">
              <Download size={14} /> Ekspor
            </button>
            <button
              type="button"
              className="pjp-btn pjp-btn--ghost-light pjp-btn--sm"
              onClick={() => importJsonInputRef.current?.click()}
              title="Muat data dari file JSON">
              <Upload size={14} /> Impor
            </button>
            <button
              type="button"
              className="pjp-btn pjp-btn--ghost-light pjp-btn--sm"
              onClick={async () => {
                if (window.confirm('Kembalikan seluruh foto, layanan, dan teks ke pengaturan awal bawaan?')) {
                  await resetCms()
                  showToast('Data dikembalikan ke bawaan awal.')
                }
              }}>
              <RotateCcw size={14} /> Reset Bawaan
            </button>
            <button
              type="button"
              className="pjp-btn pjp-btn--primary pjp-btn--sm"
              onClick={logoutAdmin}>
              <LogOut size={14} /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="pjp-admin-container">
        {/* Navigation Tabs */}
        <nav className="pjp-admin-tabs" aria-label="Menu bagian admin">
          <button
            type="button"
            className={'pjp-admin-tab' + (activeTab === 'galeri' ? ' pjp-admin-tab--active' : '')}
            onClick={() => setActiveTab('galeri')}>
            <ImageIcon size={17} /> Galeri Foto
            <span className="pjp-admin-tab__count">{data.photos.length}</span>
          </button>
          <button
            type="button"
            className={'pjp-admin-tab' + (activeTab === 'visual-beranda' ? ' pjp-admin-tab--active' : '')}
            onClick={() => setActiveTab('visual-beranda')}>
            <ImagePlus size={17} /> Foto Utama & Pilihan Beranda
          </button>
          <button
            type="button"
            className={'pjp-admin-tab' + (activeTab === 'layanan' ? ' pjp-admin-tab--active' : '')}
            onClick={() => setActiveTab('layanan')}>
            <Layers size={17} /> Layanan
            <span className="pjp-admin-tab__count">{data.services.length}</span>
          </button>
          <button
            type="button"
            className={'pjp-admin-tab' + (activeTab === 'konten' ? ' pjp-admin-tab--active' : '')}
            onClick={() => setActiveTab('konten')}>
            <Settings size={17} /> Teks & Konten Halaman
          </button>
          <button
            type="button"
            className={'pjp-admin-tab' + (activeTab === 'kontak' ? ' pjp-admin-tab--active' : '')}
            onClick={() => setActiveTab('kontak')}>
            <Phone size={17} /> Kontak & Keamanan
          </button>
        </nav>

        {/* TAB 1: GALERI FOTO */}
        {activeTab === 'galeri' && (
          <section aria-label="Manajemen Galeri Foto">
            {/* Category Stats Filter Cards */}
            <div className="pjp-stat-grid">
              <button
                type="button"
                className={'pjp-stat-card' + (filterService === 'semua' ? ' pjp-stat-card--active' : '')}
                onClick={() => { setFilterService('semua'); setPageSize(24) }}>
                <span className="pjp-stat-card__label">Semua Kategori</span>
                <span className="pjp-stat-card__value">{data.photos.length} Foto</span>
              </button>
              {data.services.map(service => {
                const count = data.photos.filter(p => p.serviceId === service.id).length
                return (
                  <button
                    type="button"
                    key={service.id}
                    className={'pjp-stat-card' + (filterService === service.id ? ' pjp-stat-card--active' : '')}
                    onClick={() => { setFilterService(service.id); setPageSize(24) }}>
                    <span className="pjp-stat-card__label">{service.title}</span>
                    <span className="pjp-stat-card__value">{count} Foto</span>
                  </button>
                )
              })}
            </div>

            {/* Upload New Photo Panel */}
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Tambah / Upload Foto Baru</h2>
                  <p className="pjp-panel__subtitle">
                    Pilih kategori layanan, lalu unggah satu atau banyak foto sekaligus dari komputer/HP Anda.
                  </p>
                </div>
              </div>

              <div className="pjp-form-grid" style={{ marginBottom: 16 }}>
                <div className="pjp-field">
                  <label htmlFor="new-photo-service">Kategori Layanan</label>
                  <select
                    id="new-photo-service"
                    value={newPhotoServiceId}
                    onChange={e => setNewPhotoServiceId(e.target.value)}>
                    {data.services.map(service => (
                      <option key={service.id} value={service.id}>
                        {service.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="pjp-field">
                  <label htmlFor="new-photo-title">Judul Foto (Opsional)</label>
                  <input
                    id="new-photo-title"
                    type="text"
                    placeholder="Kosongkan untuk nomor otomatis..."
                    value={newPhotoTitle}
                    onChange={e => setNewPhotoTitle(e.target.value)}
                  />
                </div>
                <div className="pjp-field">
                  <label htmlFor="new-photo-caption">Keterangan / Caption</label>
                  <input
                    id="new-photo-caption"
                    type="text"
                    placeholder="Foto dokumentasi kegiatan lapangan."
                    value={newPhotoCaption}
                    onChange={e => setNewPhotoCaption(e.target.value)}
                  />
                </div>
              </div>

              <div className="pjp-upload-box">
                <div>
                  <strong style={{ display: 'block', fontSize: 16, marginBottom: 4 }}>
                    Unggah File Gambar dari Perangkat (JPG, PNG, WEBP)
                  </strong>
                  <span style={{ fontSize: 13, color: '#525b5e' }}>
                    Anda dapat memilih banyak foto sekaligus. File otomatis disimpan ke server lokal dan galeri.
                  </span>
                </div>
                <label className="pjp-btn pjp-btn--primary" style={{ cursor: 'pointer' }}>
                  <Upload size={16} />
                  {isUploading ? 'Mengunggah...' : 'Pilih Foto dari Perangkat'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={isUploading}
                    style={{ display: 'none' }}
                    onChange={handleUploadNewPhotos}
                  />
                </label>
              </div>

              <form onSubmit={handleAddPhotoByUrl} style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Atau tempel URL gambar langsung (contoh: https://... atau /assets/...)"
                  value={newPhotoUrlInput}
                  onChange={e => setNewPhotoUrlInput(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', border: '1px solid rgba(17,21,22,0.24)' }}
                />
                <button type="submit" className="pjp-btn pjp-btn--dark pjp-btn--sm">
                  <Plus size={15} /> Tambah dari URL
                </button>
              </form>
            </div>

            {/* Filter, Search & Bulk Actions Toolbar */}
            <div className="pjp-toolbar">
              <div className="pjp-toolbar__left">
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Search size={16} style={{ position: 'absolute', left: 10, color: '#525b5e' }} />
                  <input
                    type="search"
                    className="pjp-search-input"
                    style={{ paddingLeft: 34 }}
                    placeholder="Cari judul, kode arsip, atau keterangan..."
                    value={searchQuery}
                    onChange={e => { setSearchQuery(e.target.value); setPageSize(24) }}
                  />
                </div>

                <select
                  value={filterService}
                  onChange={e => { setFilterService(e.target.value); setPageSize(24) }}
                  style={{ padding: '8px 12px', border: '1px solid rgba(17,21,22,0.24)', fontWeight: 600 }}>
                  <option value="semua">Semua Kategori ({data.photos.length})</option>
                  {data.services.map(service => (
                    <option key={service.id} value={service.id}>
                      {service.title} ({data.photos.filter(p => p.serviceId === service.id).length})
                    </option>
                  ))}
                </select>

                <span style={{ fontSize: 13, color: '#525b5e', fontWeight: 600 }}>
                  Menampilkan {visiblePhotos.length} dari {filteredPhotos.length} foto
                </span>
              </div>

              <div className="pjp-toolbar__right">
                {selectedIds.length > 0 ? (
                  <>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#f26a21' }}>
                      {selectedIds.length} foto dipilih
                    </span>
                    <select
                      defaultValue=""
                      onChange={e => {
                        if (e.target.value) {
                          handleBulkMoveCategory(e.target.value)
                          e.target.value = ''
                        }
                      }}
                      style={{ padding: '6px 10px', border: '1px solid #111516', fontSize: 13 }}>
                      <option value="" disabled>Pindahkan Kategori ke...</option>
                      {data.services.map(service => (
                        <option key={service.id} value={service.id}>{service.title}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="pjp-btn pjp-btn--danger pjp-btn--sm"
                      onClick={handleBulkDeletePhotos}>
                      <Trash2 size={14} /> Hapus ({selectedIds.length})
                    </button>
                    <button
                      type="button"
                      className="pjp-btn pjp-btn--outline pjp-btn--sm"
                      onClick={() => setSelectedIds([])}>
                      Batal Pilih
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="pjp-btn pjp-btn--outline pjp-btn--sm"
                    onClick={() => setSelectedIds(visiblePhotos.map(p => p.id))}>
                    Pilih {visiblePhotos.length} Foto Tampil
                  </button>
                )}
              </div>
            </div>

            {/* Photo Cards Grid */}
            <div className="pjp-photo-admin-grid">
              {visiblePhotos.map((photo, idx) => {
                const isSelected = selectedIds.includes(photo.id)
                return (
                  <article
                    key={photo.id}
                    className={'pjp-photo-card' + (isSelected ? ' pjp-photo-card--selected' : '')}>
                    <div className="pjp-photo-card__preview">
                      <img src={photo.image} alt={photo.alt} loading="lazy" />
                      <div className="pjp-photo-card__top-overlay">
                        <label className="pjp-photo-card__checkbox">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={e => {
                              setSelectedIds(prev =>
                                e.target.checked
                                  ? [...prev, photo.id]
                                  : prev.filter(id => id !== photo.id),
                              )
                            }}
                          />
                          Pilih
                        </label>
                        <span className="pjp-photo-card__id">{photo.id}</span>
                      </div>
                      <div className="pjp-photo-card__bottom-overlay">
                        <button
                          type="button"
                          className="pjp-btn pjp-btn--primary pjp-btn--sm"
                          onClick={() => triggerReplacePhoto(photo.id)}>
                          <RefreshCw size={13} /> Ganti Foto
                        </button>
                        <button
                          type="button"
                          className="pjp-btn pjp-btn--danger pjp-btn--sm"
                          onClick={() => handleDeletePhoto(photo)}>
                          <Trash2 size={13} /> Hapus
                        </button>
                      </div>
                    </div>

                    <div className="pjp-photo-card__body">
                      <div className="pjp-field">
                        <label>Judul Foto</label>
                        <input
                          type="text"
                          value={photo.title}
                          onChange={e => handleUpdatePhotoField(photo.id, 'title', e.target.value)}
                        />
                      </div>

                      <div className="pjp-field">
                        <label>Kategori Layanan</label>
                        <select
                          value={photo.serviceId}
                          onChange={e => handleUpdatePhotoField(photo.id, 'serviceId', e.target.value)}>
                          {data.services.map(service => (
                            <option key={service.id} value={service.id}>
                              {service.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="pjp-field">
                        <label>Caption / Keterangan</label>
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={e => handleUpdatePhotoField(photo.id, 'caption', e.target.value)}
                        />
                      </div>

                      <div className="pjp-photo-card__actions">
                        <span style={{ fontSize: 12, color: '#525b5e' }}>
                          #{idx + 1} · {photo.width}×{photo.height}
                        </span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            type="button"
                            className="pjp-btn pjp-btn--outline pjp-btn--sm"
                            title="Pindahkan ke urutan paling atas"
                            onClick={() => handleMovePhoto(photo.id, 'top')}>
                            Ke Atas
                          </button>
                          <button
                            type="button"
                            className="pjp-btn pjp-btn--outline pjp-btn--sm"
                            title="Geser naik"
                            onClick={() => handleMovePhoto(photo.id, 'up')}>
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            className="pjp-btn pjp-btn--outline pjp-btn--sm"
                            title="Geser turun"
                            onClick={() => handleMovePhoto(photo.id, 'down')}>
                            <ArrowDown size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            {visiblePhotos.length < filteredPhotos.length && (
              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <button
                  type="button"
                  className="pjp-btn pjp-btn--dark"
                  onClick={() => setPageSize(prev => prev + 24)}>
                  Tampilkan Lebih Banyak Foto ({filteredPhotos.length - visiblePhotos.length} tersisa)
                </button>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: VISUAL & PILIHAN BERANDA */}
        {activeTab === 'visual-beranda' && (
          <section aria-label="Pengaturan Foto Utama dan Pilihan Beranda">
            {/* Hero Image */}
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Foto Banner Utama Beranda (Hero)</h2>
                  <p className="pjp-panel__subtitle">
                    Gambar latar utama yang tampil paling atas saat pengunjung membuka halaman Beranda.
                  </p>
                </div>
              </div>
              <div className="pjp-visual-split">
                <div className="pjp-visual-thumb">
                  <img src={data.siteContent.heroImage} alt={data.siteContent.heroImageAlt} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <label className="pjp-btn pjp-btn--primary" style={{ cursor: 'pointer' }}>
                      <Upload size={15} /> Ganti Foto Hero (Upload)
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async e => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          setIsUploading(true)
                          try {
                            const uploaded = await uploadImage(file)
                            await updateCms(prev => ({
                              ...prev,
                              siteContent: { ...prev.siteContent, heroImage: uploaded.url },
                            }))
                            showToast('Foto Hero Beranda berhasil diganti!')
                          } finally {
                            setIsUploading(false)
                            e.target.value = ''
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="pjp-btn pjp-btn--outline"
                      onClick={() =>
                        updateCms(prev => ({
                          ...prev,
                          siteContent: {
                            ...prev.siteContent,
                            heroImage: DEFAULT_SITE_CONTENT.heroImage,
                            heroImageAlt: DEFAULT_SITE_CONTENT.heroImageAlt,
                          },
                        }))
                      }>
                      Kembalikan Foto Default
                    </button>
                  </div>
                  <div className="pjp-field">
                    <label>URL / Path Gambar Hero</label>
                    <input
                      type="text"
                      value={data.siteContent.heroImage}
                      onChange={e =>
                        updateCms(prev => ({
                          ...prev,
                          siteContent: { ...prev.siteContent, heroImage: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="pjp-field">
                    <label>Deskripsi Alt Gambar Hero</label>
                    <input
                      type="text"
                      value={data.siteContent.heroImageAlt}
                      onChange={e =>
                        updateCms(prev => ({
                          ...prev,
                          siteContent: { ...prev.siteContent, heroImageAlt: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* About Image */}
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Foto Bagian Tentang Kami</h2>
                  <p className="pjp-panel__subtitle">
                    Foto pendamping di sebelah kiri bagian "02 / TENTANG KAMI" pada halaman Beranda.
                  </p>
                </div>
              </div>
              <div className="pjp-visual-split">
                <div className="pjp-visual-thumb">
                  <img src={data.siteContent.aboutImage} alt={data.siteContent.aboutImageAlt} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <label className="pjp-btn pjp-btn--primary" style={{ cursor: 'pointer' }}>
                      <Upload size={15} /> Ganti Foto Tentang Kami (Upload)
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async e => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          setIsUploading(true)
                          try {
                            const uploaded = await uploadImage(file)
                            await updateCms(prev => ({
                              ...prev,
                              siteContent: { ...prev.siteContent, aboutImage: uploaded.url },
                            }))
                            showToast('Foto Tentang Kami berhasil diganti!')
                          } finally {
                            setIsUploading(false)
                            e.target.value = ''
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="pjp-btn pjp-btn--outline"
                      onClick={() =>
                        updateCms(prev => ({
                          ...prev,
                          siteContent: {
                            ...prev.siteContent,
                            aboutImage: DEFAULT_SITE_CONTENT.aboutImage,
                            aboutImageAlt: DEFAULT_SITE_CONTENT.aboutImageAlt,
                          },
                        }))
                      }>
                      Kembalikan Foto Default
                    </button>
                  </div>
                  <div className="pjp-field">
                    <label>URL / Path Gambar Tentang Kami</label>
                    <input
                      type="text"
                      value={data.siteContent.aboutImage}
                      onChange={e =>
                        updateCms(prev => ({
                          ...prev,
                          siteContent: { ...prev.siteContent, aboutImage: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="pjp-field">
                    <label>Deskripsi Alt Gambar Tentang Kami</label>
                    <input
                      type="text"
                      value={data.siteContent.aboutImageAlt}
                      onChange={e =>
                        updateCms(prev => ({
                          ...prev,
                          siteContent: { ...prev.siteContent, aboutImageAlt: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Featured Editorial Photos on Homepage */}
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Foto Dokumentasi Pilihan di Beranda</h2>
                  <p className="pjp-panel__subtitle">
                    Pilih foto mana saja dari galeri (atau unggah foto baru) untuk ditampilkan pada bagian "Pengaspalan. Dari dekat." di Beranda.
                  </p>
                </div>
              </div>

              <div className="pjp-photo-admin-grid">
                {data.editorialSelection.map((item, index) => {
                  const matchedPhoto = data.photos.find(p => p.id === item.photoId) || data.photos[0]
                  return (
                    <div key={item.id} className="pjp-photo-card">
                      <div className="pjp-photo-card__preview">
                        {matchedPhoto && (
                          <img
                            src={matchedPhoto.image}
                            alt={item.alt}
                            style={{ objectPosition: item.position }}
                          />
                        )}
                        <div className="pjp-photo-card__top-overlay">
                          <span className="pjp-photo-card__checkbox">
                            {index === 0 ? 'SLOT 1 (UTAMA BESAR)' : `SLOT ${index + 1}`}
                          </span>
                          <span className="pjp-photo-card__id">{item.photoId}</span>
                        </div>
                        <div className="pjp-photo-card__bottom-overlay">
                          <label className="pjp-btn pjp-btn--primary pjp-btn--sm" style={{ cursor: 'pointer' }}>
                            <Upload size={13} /> Upload Foto Baru ke Slot Ini
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={async e => {
                                const file = e.target.files?.[0]
                                if (!file) return
                                setIsUploading(true)
                                try {
                                  const uploaded = await uploadImage(file)
                                  const newId = `beranda-${Date.now()}`
                                  const newPhoto: ProjectPhoto = {
                                    id: newId,
                                    serviceId: data.services[0]?.id || 'asphalt-hotmix',
                                    title: item.label || 'Dokumentasi Beranda',
                                    image: uploaded.url,
                                    width: uploaded.width,
                                    height: uploaded.height,
                                    alt: item.alt,
                                    caption: item.label,
                                  }
                                  await updateCms(prev => ({
                                    ...prev,
                                    photos: [newPhoto, ...prev.photos],
                                    editorialSelection: prev.editorialSelection.map(ed =>
                                      ed.id === item.id ? { ...ed, photoId: newId } : ed,
                                    ),
                                  }))
                                  showToast(`Foto Slot ${index + 1} berhasil diperbarui!`)
                                } finally {
                                  setIsUploading(false)
                                  e.target.value = ''
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="pjp-photo-card__body">
                        <div className="pjp-field">
                          <label>Pilih dari Foto Galeri</label>
                          <select
                            value={item.photoId}
                            onChange={e =>
                              updateCms(prev => ({
                                ...prev,
                                editorialSelection: prev.editorialSelection.map(ed =>
                                  ed.id === item.id ? { ...ed, photoId: e.target.value } : ed,
                                ),
                              }))
                            }>
                            {data.photos.map(photo => (
                              <option key={photo.id} value={photo.id}>
                                {photo.id} — {photo.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="pjp-field">
                          <label>Label Judul Foto</label>
                          <input
                            type="text"
                            value={item.label}
                            onChange={e =>
                              updateCms(prev => ({
                                ...prev,
                                editorialSelection: prev.editorialSelection.map(ed =>
                                  ed.id === item.id ? { ...ed, label: e.target.value } : ed,
                                ),
                              }))
                            }
                          />
                        </div>

                        <div className="pjp-field">
                          <label>Posisi Fokus Gambar (CSS object-position)</label>
                          <input
                            type="text"
                            value={item.position}
                            placeholder="50% 50%"
                            onChange={e =>
                              updateCms(prev => ({
                                ...prev,
                                editorialSelection: prev.editorialSelection.map(ed =>
                                  ed.id === item.id ? { ...ed, position: e.target.value } : ed,
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: LAYANAN */}
        {activeTab === 'layanan' && (
          <section aria-label="Manajemen Layanan">
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Daftar Layanan PJP ({data.services.length})</h2>
                  <p className="pjp-panel__subtitle">
                    Ubah nama layanan, gambar ilustrasi/foto layanan, atau tambahkan layanan baru. Perubahan otomatis berlaku di Beranda, Filter Galeri, Footer, dan Form Konsultasi.
                  </p>
                </div>
                <button
                  type="button"
                  className="pjp-btn pjp-btn--primary"
                  onClick={async () => {
                    const idx = data.services.length + 1
                    const newService: CmsServiceItem = {
                      id: `layanan-${Date.now()}`,
                      title: `Layanan Baru ${idx}`,
                      metaCode: `0${idx} / SERVICE`,
                      summary: 'Deskripsi singkat layanan konstruksi dan perkerasan jalan.',
                      detailText: 'Detail teknis layanan konstruksi jalan.',
                      iconGlyph: '▰▰▰',
                      customImage: '/assets/services/asphalt-hotmix-800.webp',
                      imageAlt: 'Ilustrasi layanan konstruksi jalan.',
                    }
                    await updateCms(prev => ({
                      ...prev,
                      services: [...prev.services, newService],
                    }))
                    showToast('Layanan baru berhasil ditambahkan!')
                  }}>
                  <Plus size={16} /> Tambah Layanan Baru
                </button>
              </div>

              <div className="pjp-photo-admin-grid">
                {data.services.map((service, index) => {
                  const defaultIll = SERVICE_ILLUSTRATIONS[service.id]
                  const previewSrc =
                    service.customImage ||
                    (defaultIll
                      ? `/assets/services/${defaultIll.file}-800.webp`
                      : '/assets/services/asphalt-hotmix-800.webp')

                  return (
                    <article key={service.id} className="pjp-photo-card">
                      <div className="pjp-photo-card__preview" style={{ background: '#f6f4ef' }}>
                        <img
                          src={previewSrc}
                          alt={service.imageAlt || service.title}
                          style={{ objectFit: 'contain', padding: 12 }}
                        />
                        <div className="pjp-photo-card__top-overlay">
                          <span className="pjp-photo-card__checkbox">{service.metaCode}</span>
                          <span className="pjp-photo-card__id">{service.id}</span>
                        </div>
                        <div className="pjp-photo-card__bottom-overlay">
                          <label className="pjp-btn pjp-btn--primary pjp-btn--sm" style={{ cursor: 'pointer' }}>
                            <Upload size={13} /> Ganti Gambar
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={async e => {
                                const file = e.target.files?.[0]
                                if (!file) return
                                setIsUploading(true)
                                try {
                                  const uploaded = await uploadImage(file)
                                  await updateCms(prev => ({
                                    ...prev,
                                    services: prev.services.map(s =>
                                      s.id === service.id ? { ...s, customImage: uploaded.url } : s,
                                    ),
                                  }))
                                  showToast(`Gambar layanan "${service.title}" diperbarui!`)
                                } finally {
                                  setIsUploading(false)
                                  e.target.value = ''
                                }
                              }}
                            />
                          </label>
                          {service.customImage && defaultIll && (
                            <button
                              type="button"
                              className="pjp-btn pjp-btn--outline pjp-btn--sm"
                              onClick={() =>
                                updateCms(prev => ({
                                  ...prev,
                                  services: prev.services.map(s =>
                                    s.id === service.id ? { ...s, customImage: undefined } : s,
                                  ),
                                }))
                              }>
                              Reset Ilustrasi
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="pjp-photo-card__body">
                        <div className="pjp-field">
                          <label>Nama Layanan</label>
                          <input
                            type="text"
                            value={service.title}
                            onChange={e =>
                              updateCms(prev => ({
                                ...prev,
                                services: prev.services.map(s =>
                                  s.id === service.id ? { ...s, title: e.target.value } : s,
                                ),
                              }))
                            }
                          />
                        </div>

                        <div className="pjp-field">
                          <label>Kode Label (Meta Code)</label>
                          <input
                            type="text"
                            value={service.metaCode}
                            onChange={e =>
                              updateCms(prev => ({
                                ...prev,
                                services: prev.services.map(s =>
                                  s.id === service.id ? { ...s, metaCode: e.target.value } : s,
                                ),
                              }))
                            }
                          />
                        </div>

                        <div className="pjp-field">
                          <label>Ringkasan Layanan</label>
                          <textarea
                            rows={2}
                            value={service.summary}
                            onChange={e =>
                              updateCms(prev => ({
                                ...prev,
                                services: prev.services.map(s =>
                                  s.id === service.id ? { ...s, summary: e.target.value } : s,
                                ),
                              }))
                            }
                          />
                        </div>

                        <div className="pjp-photo-card__actions">
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button
                              type="button"
                              className="pjp-btn pjp-btn--outline pjp-btn--sm"
                              disabled={index === 0}
                              onClick={() =>
                                updateCms(prev => {
                                  const list = [...prev.services]
                                  if (index > 0) {
                                    ;[list[index - 1], list[index]] = [list[index], list[index - 1]]
                                  }
                                  return { ...prev, services: list }
                                })
                              }>
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              className="pjp-btn pjp-btn--outline pjp-btn--sm"
                              disabled={index === data.services.length - 1}
                              onClick={() =>
                                updateCms(prev => {
                                  const list = [...prev.services]
                                  if (index < list.length - 1) {
                                    ;[list[index + 1], list[index]] = [list[index], list[index + 1]]
                                  }
                                  return { ...prev, services: list }
                                })
                              }>
                              <ArrowDown size={13} />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="pjp-btn pjp-btn--danger pjp-btn--sm"
                            disabled={data.services.length <= 1}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Hapus layanan "${service.title}"?`,
                                )
                              ) {
                                updateCms(prev => ({
                                  ...prev,
                                  services: prev.services.filter(s => s.id !== service.id),
                                }))
                                showToast(`Layanan "${service.title}" dihapus.`)
                              }
                            }}>
                            <Trash2 size={13} /> Hapus
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: TEKS & KONTEN HALAMAN */}
        {activeTab === 'konten' && (
          <section aria-label="Manajemen Teks Halaman">
            {/* Hero Section Text */}
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Identitas Brand & Hero Beranda</h2>
                  <p className="pjp-panel__subtitle">Teks utama pada bagian atas halaman depan.</p>
                </div>
              </div>
              <div className="pjp-form-grid">
                <div className="pjp-field">
                  <label>Nama Brand Bagian 1</label>
                  <input
                    type="text"
                    value={data.siteContent.brandNameFirst}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, brandNameFirst: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Nama Brand Bagian 2 (Cetak Tebal)</label>
                  <input
                    type="text"
                    value={data.siteContent.brandNameStrong}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, brandNameStrong: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Kicker Hero</label>
                  <input
                    type="text"
                    value={data.siteContent.heroKicker}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, heroKicker: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Judul Hero Baris 1</label>
                  <input
                    type="text"
                    value={data.siteContent.heroTitleLine1}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, heroTitleLine1: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Judul Hero Baris 2 (Miring / Oranye)</label>
                  <input
                    type="text"
                    value={data.siteContent.heroTitleLine2}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, heroTitleLine2: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div className="pjp-field" style={{ marginTop: 14 }}>
                <label>Paragraf Deskripsi Hero</label>
                <textarea
                  rows={2}
                  value={data.siteContent.heroDescription}
                  onChange={e =>
                    updateCms(prev => ({
                      ...prev,
                      siteContent: { ...prev.siteContent, heroDescription: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            {/* Services & About Text */}
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Bagian Layanan & Tentang Kami</h2>
                </div>
              </div>
              <div className="pjp-form-grid">
                <div className="pjp-field">
                  <label>Judul Layanan Baris 1</label>
                  <input
                    type="text"
                    value={data.siteContent.servicesTitleLine1}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, servicesTitleLine1: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Judul Layanan Baris 2 (Miring)</label>
                  <input
                    type="text"
                    value={data.siteContent.servicesTitleLine2}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, servicesTitleLine2: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Deskripsi Bagian Layanan</label>
                  <input
                    type="text"
                    value={data.siteContent.servicesDescription}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, servicesDescription: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <hr style={{ margin: '20px 0', border: 0, borderTop: '1px solid rgba(17,21,22,0.1)' }} />

              <div className="pjp-form-grid">
                <div className="pjp-field">
                  <label>Judul Tentang Kami (Teks Awal)</label>
                  <input
                    type="text"
                    value={data.siteContent.aboutTitleNormal}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, aboutTitleNormal: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Judul Tentang Kami (Teks Miring)</label>
                  <input
                    type="text"
                    value={data.siteContent.aboutTitleItalic}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, aboutTitleItalic: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
              <div className="pjp-field" style={{ marginTop: 14 }}>
                <label>Paragraf Tentang Kami</label>
                <textarea
                  rows={3}
                  value={data.siteContent.aboutDescription}
                  onChange={e =>
                    updateCms(prev => ({
                      ...prev,
                      siteContent: { ...prev.siteContent, aboutDescription: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="pjp-form-grid" style={{ marginTop: 14 }}>
                {data.siteContent.aboutFacts.map((fact, idx) => (
                  <div className="pjp-field" key={idx}>
                    <label>Poin Langkah {fact.number}</label>
                    <input
                      type="text"
                      value={fact.text}
                      onChange={e =>
                        updateCms(prev => ({
                          ...prev,
                          siteContent: {
                            ...prev.siteContent,
                            aboutFacts: prev.siteContent.aboutFacts.map((item, i) =>
                              i === idx ? { ...item, text: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Gallery, Consultation & Footer Text */}
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Halaman Galeri, Konsultasi & Footer</h2>
                </div>
              </div>
              <div className="pjp-form-grid">
                <div className="pjp-field">
                  <label>Deskripsi Halaman Galeri Proyek</label>
                  <input
                    type="text"
                    value={data.siteContent.galleryDescription}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, galleryDescription: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Catatan Bawah Galeri Proyek</label>
                  <input
                    type="text"
                    value={data.siteContent.galleryNote}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, galleryNote: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Deskripsi Seksi Konsultasi Beranda</label>
                  <input
                    type="text"
                    value={data.siteContent.consultationDescription}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, consultationDescription: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Deskripsi Singkat di Footer</label>
                  <input
                    type="text"
                    value={data.siteContent.footerDescription}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        siteContent: { ...prev.siteContent, footerDescription: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 5: KONTAK & KEAMANAN */}
        {activeTab === 'kontak' && (
          <section aria-label="Manajemen Kontak dan Keamanan">
            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">Nomor WhatsApp & Instagram Resmi</h2>
                  <p className="pjp-panel__subtitle">
                    Seluruh tombol konsultasi, tombol WhatsApp mengambang, dan tautan footer akan langsung menggunakan nomor di bawah ini.
                  </p>
                </div>
              </div>

              <div className="pjp-form-grid">
                <div className="pjp-field">
                  <label>Nomor WhatsApp (Format kode negara tanpa +)</label>
                  <input
                    type="text"
                    placeholder="6288221189557"
                    value={data.contact.whatsappNumber}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        contact: { ...prev.contact, whatsappNumber: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Tampilan Nomor WhatsApp</label>
                  <input
                    type="text"
                    placeholder="088221189557"
                    value={data.contact.whatsappDisplay}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        contact: { ...prev.contact, whatsappDisplay: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>Username Instagram</label>
                  <input
                    type="text"
                    placeholder="@pengaspalanmedan_cvcamar"
                    value={data.contact.instagramUsername}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        contact: { ...prev.contact, instagramUsername: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>URL Profil Instagram</label>
                  <input
                    type="url"
                    placeholder="https://www.instagram.com/pengaspalanmedan_cvcamar?dmpr=MW01ejJkNmYzbjN5ZQ=="
                    value={data.contact.instagramUrl}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        contact: { ...prev.contact, instagramUrl: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Alamat Kantor Lengkap</label>
                  <input
                    type="text"
                    placeholder="Jl. Balai Desa No.14, Polonia, Kec. Medan Polonia, Kota Medan, Sumatera Utara 20152"
                    value={data.contact.address || ''}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        contact: { ...prev.contact, address: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>URL Embed Peta Google Maps (Iframe src)</label>
                  <input
                    type="url"
                    placeholder="https://www.google.com/maps?q=...&output=embed"
                    value={data.contact.mapsEmbedUrl || ''}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        contact: { ...prev.contact, mapsEmbedUrl: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="pjp-field">
                  <label>URL Tombol Rute Google Maps</label>
                  <input
                    type="url"
                    placeholder="https://www.google.com/maps/search/?api=1&query=..."
                    value={data.contact.mapsLinkUrl || ''}
                    onChange={e =>
                      updateCms(prev => ({
                        ...prev,
                        contact: { ...prev.contact, mapsLinkUrl: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="pjp-panel">
              <div className="pjp-panel__header">
                <div>
                  <h2 className="pjp-panel__title">PIN / Kata Sandi Panel Admin</h2>
                  <p className="pjp-panel__subtitle">
                    Ganti PIN yang digunakan untuk masuk ke halaman <code>/admin</code>.
                  </p>
                </div>
              </div>
              <form
                onSubmit={e => {
                  e.preventDefault()
                  if (!newPin.trim()) return
                  changeAdminPin(newPin)
                  setNewPin('')
                  showToast('PIN Admin berhasil diperbarui!')
                }}
                style={{ display: 'flex', gap: 12, maxWidth: 460, alignItems: 'flex-end' }}>
                <div className="pjp-field" style={{ flex: 1 }}>
                  <label htmlFor="new-pin-input">PIN Admin Baru</label>
                  <input
                    id="new-pin-input"
                    type="text"
                    placeholder="Masukkan PIN baru..."
                    value={newPin}
                    onChange={e => setNewPin(e.target.value)}
                  />
                </div>
                <button type="submit" className="pjp-btn pjp-btn--dark">
                  <Check size={15} /> Simpan PIN
                </button>
              </form>
            </div>
          </section>
        )}
      </main>

      {toast && (
        <div className="pjp-admin-toast" role="status" aria-live="polite">
          <Check size={18} color="#f26a21" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
