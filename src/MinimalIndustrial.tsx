import React, { useEffect } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import { EditorialGallery } from './components/EditorialGallery'
import { ServiceDetails } from './components/ServiceDetails'
import { SERVICE_ILLUSTRATIONS } from './data/serviceIllustrations'
import { useSiteMotion } from './motion/useSiteMotion'
import { useCms } from './cms/CmsContext'
import './home-final-sections.css'

type Props = {
  onOpenInquiry: (serviceName?: string) => void
}

export const MinimalIndustrial: React.FC<Props> = ({ onOpenInquiry }) => {
  const { data, buildWhatsAppUrl } = useCms()
  const { services: SERVICES_LIST, siteContent, contact } = data
  const motionRoot = useSiteMotion()

  useEffect(() => {
    if (window.location.hash === '#kontak') {
      window.location.replace('/kontak')
      return
    }
    if (window.location.hash) {
      requestAnimationFrame(() => {
        const target = document.getElementById(window.location.hash.slice(1))
        target?.scrollIntoView({ behavior: 'auto', block: 'start' })
      })
    }
  }, [])

  const goTo = (event: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    const section = document.getElementById(target.slice(1))
    if (!section) return
    event.preventDefault()
    section.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
    window.history.replaceState(null, '', target)
    section.focus({ preventScroll: true })
  }

  const isDefaultHero = siteContent.heroImage === '/assets/pjp-preview/asphalt-access-preview.webp'
  const isDefaultAbout = siteContent.aboutImage === '/assets/pjp-preview/road-roller-preview.webp'

  return (
    <div ref={motionRoot} className="minimal-site">
      <a className="minimal-skip" href="#main">Lewati ke konten</a>
      <SiteHeader onOpenInquiry={onOpenInquiry} />

      <main id="main" tabIndex={-1}>
        <section className="minimal-hero" id="beranda" tabIndex={-1} aria-labelledby="minimal-hero-title">
          <img
            className="minimal-hero__image"
            src={siteContent.heroImage}
            srcSet={
              isDefaultHero
                ? '/assets/pjp-preview/asphalt-access-preview-400.webp 400w, /assets/pjp-preview/asphalt-access-preview-700.webp 700w, /assets/pjp-preview/asphalt-access-preview.webp 1200w'
                : undefined
            }
            sizes="max(100vw, 134svh)"
            alt={siteContent.heroImageAlt}
            width={1200}
            height={900}
            fetchPriority="high"
          />
          <div className="minimal-hero__shade" aria-hidden="true" />
          <div className="minimal-container minimal-hero__content">
            <div className="minimal-kicker minimal-kicker--light">
              <span className="minimal-kicker__line" /> {siteContent.heroKicker}
            </div>
            <h1 id="minimal-hero-title">
              <span className="motion-hero-line" data-hero-line>{siteContent.heroTitleLine1}</span>
              <br />
              <em className="motion-hero-line" data-hero-line>{siteContent.heroTitleLine2}</em>
            </h1>
            <p data-hero-support>{siteContent.heroDescription}</p>
            <div className="minimal-hero__buttons" data-hero-support>
              <a className="minimal-button minimal-button--primary" href="#layanan" onClick={(event) => goTo(event, '#layanan')}>
                Lihat layanan <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <button type="button" className="minimal-button minimal-button--outline"
                onClick={() => onOpenInquiry()}>Isi kebutuhan proyek <ArrowRight size={17} aria-hidden="true" /></button>
            </div>
          </div>
        </section>

        <section id="layanan" tabIndex={-1} className="minimal-services minimal-section" aria-labelledby="minimal-services-title">
          <div className="minimal-container">
            <div className="minimal-section-heading minimal-section-heading--center">
              <span className="minimal-kicker">{siteContent.servicesKicker}</span>
              <h2 id="minimal-services-title" data-motion="title">
                {siteContent.servicesTitleLine1}<br /><em>{siteContent.servicesTitleLine2}</em>
              </h2>
              <p data-motion="copy">{siteContent.servicesDescription}</p>
            </div>
            <div className="minimal-service-grid">
              {SERVICES_LIST.map((service, index) => {
                const illustration = SERVICE_ILLUSTRATIONS[service.id]
                const hasCustom = Boolean(service.customImage)
                const asset = illustration ? '/assets/services/' + illustration.file : '/assets/services/asphalt-hotmix'
                return (
                  <article key={service.id} className="minimal-service"
                    aria-labelledby={'service-' + service.id}>
                    <div className="minimal-service__visual" data-motion="illustration" data-motion-order={index}>
                      <img
                        src={hasCustom ? service.customImage! : asset + '-800.webp'}
                        srcSet={hasCustom ? undefined : asset + '-400.webp 400w, ' + asset + '-800.webp 800w'}
                        sizes="(min-width: 1100px) 340px, (min-width: 800px) 340px, (min-width: 520px) calc((90vw - 32px) / 2), (min-width: 380px) 304px, calc(100vw - 32px)"
                        width={800} height={640}
                        loading="lazy" decoding="async"
                        alt={service.imageAlt || illustration?.alt || service.title}
                      />
                    </div>
                    <h3 id={'service-' + service.id}>
                      <a href="#kontak" className="minimal-service__inquiry" data-service={service.id} aria-haspopup="dialog"
                        aria-label={'Konsultasi ' + service.title} onClick={event => { event.preventDefault(); onOpenInquiry(service.title) }}>
                        {service.title} <ArrowUpRight size={17} aria-hidden="true" />
                      </a>
                    </h3>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <ServiceDetails onOpenInquiry={onOpenInquiry} />

        <section id="tentang" tabIndex={-1} className="minimal-story" aria-labelledby="minimal-story-title">
          <div className="minimal-story__image">
            <img
              src={siteContent.aboutImage}
              loading="lazy"
              srcSet={
                isDefaultAbout
                  ? '/assets/pjp-preview/road-roller-preview-400.webp 400w, /assets/pjp-preview/road-roller-preview-700.webp 700w, /assets/pjp-preview/road-roller-preview.webp 1200w'
                  : undefined
              }
              sizes="(max-width:950px) 100vw, 50vw"
              alt={siteContent.aboutImageAlt}
              width={1200}
              height={900}
            />
          </div>
          <div className="minimal-story__copy">
            <div className="minimal-story__copy-inner">
              <span className="minimal-kicker minimal-kicker--light">{siteContent.aboutKicker}</span>
              <h2 id="minimal-story-title" data-motion="title">
                {siteContent.aboutTitleNormal}<em>{siteContent.aboutTitleItalic}</em>
              </h2>
              <p data-motion="copy">{siteContent.aboutDescription}</p>
              <div className="minimal-story__facts" data-motion="copy">
                {siteContent.aboutFacts.map((fact, idx) => (
                  <div key={idx}>
                    <span>{fact.number}</span>
                    <strong>{fact.text}</strong>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => onOpenInquiry()} className="minimal-text-button minimal-text-button--light">
                Isi kebutuhan proyek <ArrowUpRight size={19} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <EditorialGallery />

        <section id="konsultasi" tabIndex={-1} className="home-consultation" aria-labelledby="home-consultation-title">
          <div className="minimal-container minimal-container--wide home-consultation__grid">
            <div className="home-consultation__main" data-avoid-floating-contact>
              <h2 id="home-consultation-title">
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
          <noscript>
            <p className="minimal-container minimal-container--wide home-consultation__fallback">
              Anda dapat langsung menghubungi <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">WhatsApp CV Camar Cermelang: {contact.whatsappDisplay}</a>.
            </p>
          </noscript>
        </section>
      </main>

      <SiteFooter onOpenInquiry={onOpenInquiry} />
    </div>
  )
}
