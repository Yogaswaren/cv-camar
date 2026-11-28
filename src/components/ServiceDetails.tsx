import React from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { useCms } from '../cms/CmsContext'
import {
  ADVANTAGES,
  HOTMIX_TYPES,
  LAYER_FUNCTIONS,
  SERVICE_DETAILS_INTRO,
  SERVICE_PACKAGES,
} from '../data/serviceDetails'
import './service-details.css'

type Props = {
  onOpenInquiry: (serviceName?: string) => void
}

export const ServiceDetails: React.FC<Props> = ({ onOpenInquiry }) => {
  const { buildWhatsAppUrl } = useCms()

  return (
    <section id="paket-layanan" tabIndex={-1} className="svc" aria-labelledby="svc-title">
      {/* 1. Pengantar + tiga paket kerja */}
      <div className="svc-band svc-band--paper">
        <div className="minimal-container svc__container">
          <header className="svc-intro">
            <div className="svc-intro__title">
              <span className="minimal-kicker">
                <span className="minimal-kicker__line" /> {SERVICE_DETAILS_INTRO.kicker}
              </span>
              <h2 id="svc-title" data-motion="title">
                {SERVICE_DETAILS_INTRO.titleLine1}
                <br />
                <em>{SERVICE_DETAILS_INTRO.titleLine2}</em>
              </h2>
            </div>
            <div className="svc-intro__copy">
              <p data-motion="copy">{SERVICE_DETAILS_INTRO.description}</p>
              <div className="svc-intro__audience">
                <span>{SERVICE_DETAILS_INTRO.audienceLabel}</span>
                <ul>
                  {SERVICE_DETAILS_INTRO.audience.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </header>

          <div className="svc-packages">
            {SERVICE_PACKAGES.map(pkg => (
              <article key={pkg.number} className="svc-package" aria-labelledby={'svc-package-' + pkg.number}>
                <span className="svc-package__number" aria-hidden="true">{pkg.number}</span>
                <h3 id={'svc-package-' + pkg.number}>{pkg.title}</h3>
                {pkg.note && <p className="svc-package__note">{pkg.note}</p>}
                <ol className="svc-package__steps">
                  {pkg.steps.map((step, index) => (
                    <li key={index}>
                      <span className="svc-package__dot" aria-hidden="true">{index + 1}</span>
                      <span className="svc-package__text">
                        {step.label && <strong>{step.label}</strong>}
                        {step.label ? ' — ' : ''}
                        {step.text}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Penampang lapisan jalan */}
      <div className="svc-band svc-band--dark">
        <div className="minimal-container svc__container svc-layers">
          <div className="svc-layers__lead">
            <span className="minimal-kicker minimal-kicker--light">
              <span className="minimal-kicker__line" /> {LAYER_FUNCTIONS.kicker}
            </span>
            <h3 className="svc-heading svc-heading--light" data-motion="title">
              {LAYER_FUNCTIONS.titleLine1} <em>{LAYER_FUNCTIONS.titleLine2}</em>
            </h3>
            <p data-motion="copy">{LAYER_FUNCTIONS.description}</p>
          </div>

          <ol className="svc-stack" aria-label="Lapisan jalan dari atas ke bawah">
            {LAYER_FUNCTIONS.items.map((layer, index) => (
              <li key={layer.name} className={'svc-stack__row svc-stack__row--' + layer.tone}>
                <span className="svc-stack__slab" aria-hidden="true" />
                <div className="svc-stack__body">
                  <div className="svc-stack__head">
                    <span className="svc-stack__order">Lapis {index + 1}</span>
                    <h4>{layer.name}</h4>
                    <span className="svc-stack__meta">{layer.meta}</span>
                  </div>
                  <p>{layer.text}</p>
                </div>
              </li>
            ))}
            <li className="svc-stack__row svc-stack__row--ground">
              <span className="svc-stack__slab" aria-hidden="true" />
              <div className="svc-stack__body">
                <div className="svc-stack__head">
                  <span className="svc-stack__order">Dasar</span>
                  <h4>{LAYER_FUNCTIONS.groundLabel}</h4>
                </div>
                <p>{LAYER_FUNCTIONS.groundText}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>

      {/* 3. Pilihan jenis hotmix */}
      <div className="svc-band svc-band--white">
        <div className="minimal-container svc__container">
          <header className="svc-hotmix__head">
            <div>
              <span className="minimal-kicker">
                <span className="minimal-kicker__line" /> {HOTMIX_TYPES.kicker}
              </span>
              <h3 className="svc-heading" data-motion="title">
                {HOTMIX_TYPES.titleLine1} <em>{HOTMIX_TYPES.titleLine2}</em>
              </h3>
            </div>
            <p data-motion="copy">{HOTMIX_TYPES.description}</p>
          </header>

          <div className="svc-hotmix__grid">
            {HOTMIX_TYPES.items.map(item => (
              <article key={item.name} className="svc-hotmix__card">
                <div
                  className="svc-hotmix__meter"
                  role="img"
                  aria-label={`${HOTMIX_TYPES.loadLabel}: ${item.levelText} (${item.level} dari 4)`}>
                  {[1, 2, 3, 4].map(n => (
                    <span key={n} className={n <= item.level ? 'is-on' : ''} />
                  ))}
                </div>
                <span className="svc-hotmix__level">{item.levelText}</span>
                <h4>{item.name}</h4>
                <span className="svc-hotmix__alias">{item.alias}</span>
                <p>{item.text}</p>
                <span className="svc-hotmix__use">{item.use}</span>
              </article>
            ))}
          </div>
          <p className="svc-hotmix__footnote">{HOTMIX_TYPES.footnote}</p>
        </div>
      </div>

      {/* 4. Keunggulan + ajakan */}
      <div className="svc-band svc-band--action">
        <div className="minimal-container svc__container svc-cta">
          <div className="svc-cta__lead">
            <span className="svc-cta__kicker">
              <span className="minimal-kicker__line" /> {ADVANTAGES.kicker}
            </span>
            <h3 data-motion="title">
              {ADVANTAGES.titleLine1}
              <br />
              {ADVANTAGES.titleLine2}
            </h3>
            <div className="svc-cta__actions">
              <button type="button" className="minimal-button svc-cta__primary" onClick={() => onOpenInquiry()}>
                Minta penawaran <ArrowUpRight size={17} aria-hidden="true" />
              </button>
              <a
                className="minimal-button svc-cta__secondary"
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer">
                Chat WhatsApp
              </a>
            </div>
          </div>
          <ul className="svc-cta__list">
            {ADVANTAGES.items.map((item, index) => (
              <li key={item}>
                <span className="svc-cta__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="svc-cta__text">{item}</span>
                <Check size={18} strokeWidth={3} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
