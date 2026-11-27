import { useMemo } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react'
import { projectPhotoSrcSet } from '../data/projectGallery'
import { usePhotoLightbox } from './usePhotoLightbox'
import { useCms } from '../cms/CmsContext'

const featuredSizes = '(max-width: 760px) 90vw, (max-width: 1100px) 55vw, (max-width: 1600px) 59vw, 931px'
const detailSizes = '(max-width: 760px) 45vw, (max-width: 1100px) 34vw, (max-width: 1600px) 31vw, 490px'

export function EditorialGallery() {
  const { data } = useCms()
  const { photos: allPhotos, editorialSelection, siteContent } = data

  const photos = useMemo(
    () =>
      editorialSelection.flatMap(selection => {
        const photo = allPhotos.find(item => item.id === selection.photoId) || allPhotos[0]
        return photo
          ? [
            {
              ...photo,
              label: selection.label,
              alt: selection.alt || photo.alt,
              position: selection.position || '50% 50%',
              archive: photo.id.replace(/^arsip-/, ''),
            },
          ]
          : []
      }),
    [allPhotos, editorialSelection],
  )

  const { activeIndex, dialogProps, openPhoto, closePhoto, movePhoto } = usePhotoLightbox(photos.length)
  const activePhoto = activeIndex === null ? undefined : photos[activeIndex]

  const renderPhoto = (photo: typeof photos[number], index: number, featured = false) => (
    <a className="home-gallery__photo" key={photo.id + '-' + index} href={photo.image}
      aria-label={'Perbesar foto: ' + photo.label + ', arsip ' + photo.archive} aria-haspopup="dialog"
      data-motion="photo" data-motion-order={index} onClick={event => openPhoto(index, event)}>
      <img src={photo.image} srcSet={projectPhotoSrcSet(photo)} sizes={featured ? featuredSizes : detailSizes}
        width={photo.width} height={photo.height} alt={photo.alt}
        loading="lazy" decoding="async" style={{ objectPosition: photo.position }} />
      <span className="home-gallery__zoom" aria-hidden="true"><Maximize2 size={18} /></span>
    </a>
  )

  return (
    <section className="home-gallery" id="proyek" tabIndex={-1} aria-labelledby="home-gallery-title">
      <div className="minimal-container minimal-container--wide" data-avoid-floating-contact>
        <div className="home-gallery__intro">
          <h2 id="home-gallery-title">
            {siteContent.editorialTitleLine1}<br /><span>{siteContent.editorialTitleLine2}</span>
          </h2>
          <div className="home-gallery__detail">
            <p>{siteContent.editorialSubtitle1}</p>
            <p>{siteContent.editorialSubtitle2}</p>
          </div>
        </div>
        {photos.length > 0 && (
          <div className="home-gallery__photos">
            {renderPhoto(photos[0], 0, true)}
            <div className="home-gallery__supporting">
              {photos.slice(1, 3).map((photo, index) => renderPhoto(photo, index + 1))}
            </div>
          </div>
        )}
        <div className="home-gallery__end">
          <p>Cuplikan dari lapangan.<br /><span>Lihat lebih dekat, atau jelajahi dokumentasi lainnya.</span></p>
          <a className="home-gallery__link" href="/galeri-proyek">
            Buka galeri proyek <ArrowUpRight size={22} aria-hidden="true" />
          </a>
        </div>
      </div>

      <dialog className="editorial-lightbox" aria-labelledby="editorial-lightbox-title" {...dialogProps}>
        {activePhoto && activeIndex !== null && (
          <div className="editorial-lightbox__inner">
            <div className="editorial-lightbox__bar">
              <h2 id="editorial-lightbox-title">{activePhoto.label} <span>/ {activePhoto.archive}</span></h2>
              <button type="button" onClick={closePhoto} aria-label="Tutup foto"><X size={24} aria-hidden="true" /></button>
            </div>
            <img src={activePhoto.image} width={activePhoto.width} height={activePhoto.height} alt={activePhoto.alt} />
            <div className="editorial-lightbox__bar">
              <span role="status" aria-atomic="true">{activeIndex + 1} / {photos.length}</span>
              <div>
                <button type="button" onClick={() => movePhoto(-1)} aria-label="Foto sebelumnya"><ArrowLeft size={22} aria-hidden="true" /></button>
                <button type="button" onClick={() => movePhoto(1)} aria-label="Foto berikutnya"><ArrowRight size={22} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
