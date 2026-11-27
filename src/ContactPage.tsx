import React, { useEffect } from 'react'
import { ArrowUpRight, MapPin, Navigation, Phone } from 'lucide-react'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import { useSiteMotion } from './motion/useSiteMotion'
import { useCms } from './cms/CmsContext'
import './home-final-sections.css'

type Props = {
  onOpenInquiry: (serviceName?: string) => void
}

export const ContactPage: React.FC<Props> = ({ onOpenInquiry }) => {
  const { data, buildWhatsAppUrl } = useCms()
  const { contact, siteContent } = data
  const motionRoot = useSiteMotion()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    document.title = `Kontak & Lokasi | ${siteContent.brandNameFirst}`
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (description) {
      description.content = `Hubungi ${siteContent.brandNameFirst} — WhatsApp ${contact.whatsappDisplay}, Alamat: ${contact.address}.`
    }
  }, [siteContent.brandNameFirst, contact.whatsappDisplay, contact.address])

  return (
    <div ref={motionRoot} className="minimal-site contact-page">
      <a className="minimal-skip" href="#main">Lewati ke kontak</a>
      <SiteHeader onOpenInquiry={onOpenInquiry} activePage="kontak" />

      <main id="main" tabIndex={-1}>
        <section id="kontak-utama" className="home-contact-section home-contact-section--page" aria-labelledby="contact-page-title">
          <div className="minimal-container home-contact__container">
            <div className="home-contact__layout">
              <div className="home-contact__info">
                <div className="home-contact__header-meta">
                  <span className="minimal-kicker">
                    <span className="minimal-kicker__line" /> KONTAK &amp; LOKASI RESMI
                  </span>
                  <div className="home-contact__badge">
                    <span className="home-contact__stars" aria-label="Rating 5.0 bintang">★ 5,0</span>
                    <span>Kontraktor Aspal Medan · <strong>Buka</strong></span>
                  </div>
                </div>

                <h1 id="contact-page-title" className="home-contact__title" data-motion="title">
                  Hubungi &amp; Kunjungi<br /><em>Kantor Kami.</em>
                </h1>

                <p className="home-contact__summary">
                  <strong>CV. Camar Cemerlang</strong> adalah kontraktor pengaspalan di Medan yang menjalankan usaha secara turun-temurun dengan fokus pada pengerjaan sesuai spesifikasi yang diminta.
                </p>

                <div className="home-contact__list">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="home-contact__item">
                    <div className="home-contact__item-icon" aria-hidden="true">
                      <Phone size={20} />
                    </div>
                    <div className="home-contact__item-content">
                      <span className="home-contact__item-label">Telepon &amp; WhatsApp Resmi</span>
                      <strong className="home-contact__item-number">{contact.whatsappDisplay}</strong>
                      <span className="home-contact__item-sub">Respons cepat untuk konsultasi &amp; survei lokasi</span>
                    </div>
                    <span className="home-contact__item-cta home-contact__item-cta--primary">
                      Chat WA <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </a>

                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="home-contact__item">
                    <div className="home-contact__item-icon" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85"
                        strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                    </div>
                    <div className="home-contact__item-content">
                      <span className="home-contact__item-label">Instagram Resmi</span>
                      <strong className="home-contact__item-title">{contact.instagramUsername}</strong>
                      <span className="home-contact__item-sub">Dokumentasi pengaspalan &amp; aktivitas lapangan</span>
                    </div>
                    <span className="home-contact__item-cta">
                      Lihat IG <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </a>

                  <a
                    href={contact.mapsLinkUrl || 'https://www.google.com/maps/search/?api=1&query=Jasa+Pengaspalan+CV.+Camar+Cemerlang+Jl.+Balai+Desa+No.14+Polonia+Medan'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="home-contact__item">
                    <div className="home-contact__item-icon" aria-hidden="true">
                      <MapPin size={20} />
                    </div>
                    <div className="home-contact__item-content">
                      <span className="home-contact__item-label">Alamat Kantor</span>
                      <strong className="home-contact__item-address">
                        {contact.address || 'Jl. Balai Desa No.14, Polonia, Kec. Medan Polonia, Kota Medan, Sumatera Utara 20152'}
                      </strong>
                    </div>
                    <span className="home-contact__item-cta">
                      <Navigation size={14} aria-hidden="true" /> Rute
                    </span>
                  </a>
                </div>
              </div>

              <div className="home-contact__map-wrapper">
                <div className="home-contact__map-card">
                  <div className="home-contact__map-header">
                    <div className="home-contact__map-title-group">
                      <span className="home-contact__map-dot" aria-hidden="true" />
                      <div>
                        <span className="home-contact__map-eyebrow">Lokasi Google Maps</span>
                        <strong className="home-contact__map-name">CV. Camar Cemerlang</strong>
                      </div>
                    </div>
                    <a
                      href={contact.mapsLinkUrl || 'https://www.google.com/maps/search/?api=1&query=Jasa+Pengaspalan+CV.+Camar+Cemerlang+Jl.+Balai+Desa+No.14+Polonia+Medan'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="home-contact__map-open">
                      Buka Maps <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </div>
                  <div className="home-contact__map-frame">
                    <iframe
                      src={contact.mapsEmbedUrl || 'https://www.google.com/maps?q=Jl.+Balai+Desa+No.14,+Polonia,+Kec.+Medan+Polonia,+Kota+Medan,+Sumatera+Utara+20152&output=embed'}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Peta Lokasi Kantor CV Camar Cermelang di Medan Polonia"
                    />
                  </div>
                  <div className="home-contact__map-footer">
                    <MapPin size={15} aria-hidden="true" />
                    <span>Jl. Balai Desa No.14, Medan Polonia, Kota Medan 20152</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="konsultasi" tabIndex={-1} className="home-consultation" aria-labelledby="contact-consultation-title">
          <div className="minimal-container minimal-container--wide home-consultation__grid">
            <div className="home-consultation__main" data-avoid-floating-contact>
              <h2 id="contact-consultation-title">
                {siteContent.consultationTitleLine1}<br /><em>{siteContent.consultationTitleLine2}</em>
              </h2>
              <p>{siteContent.consultationDescription}</p>
              <button className="home-consultation__action" type="button" onClick={() => onOpenInquiry()} aria-haspopup="dialog">
                Ceritakan kebutuhan proyek <ArrowUpRight size={23} aria-hidden="true" />
              </button>
            </div>
            <div className="home-consultation__preparation" data-avoid-floating-contact>
              <h3>Untuk memulai percakapan</h3>
              <dl>
                <div><dt>Pekerjaan</dt><dd>Apa yang ingin dikerjakan?</dd></div>
                <div><dt>Lokasi</dt><dd>Di mana rencananya?</dd></div>
                <div><dt>Ukuran</dt><dd>Perkiraan luas, jika sudah ada.</dd></div>
              </dl>
              <p>Belum lengkap? Sampaikan yang Anda ketahui dulu.</p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter onOpenInquiry={onOpenInquiry} galleryPage />
    </div>
  )
}
