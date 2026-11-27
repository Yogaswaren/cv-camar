import type { ServiceItem } from '../types'
import type { ProjectPhoto } from '../data/projectGallery'
import { SERVICES_LIST } from '../data/mockData'
import { PROJECT_PHOTOS } from '../data/projectGallery'
import { CONTACT } from '../config/contact'
import { SERVICE_ILLUSTRATIONS } from '../data/serviceIllustrations'

export interface CmsServiceItem extends ServiceItem {
  customImage?: string
  imageAlt?: string
}

export interface CmsEditorialItem {
  id: string
  photoId: string
  label: string
  alt: string
  position: string
}

export interface CmsContactConfig {
  whatsappNumber: string
  whatsappDisplay: string
  instagramUsername: string
  instagramUrl: string
  address: string
  mapsEmbedUrl: string
  mapsLinkUrl: string
}

export interface CmsSiteContent {
  brandNameFirst: string
  brandNameStrong: string
  heroKicker: string
  heroTitleLine1: string
  heroTitleLine2: string
  heroDescription: string
  heroImage: string
  heroImageAlt: string
  servicesKicker: string
  servicesTitleLine1: string
  servicesTitleLine2: string
  servicesDescription: string
  aboutKicker: string
  aboutTitleNormal: string
  aboutTitleItalic: string
  aboutDescription: string
  aboutImage: string
  aboutImageAlt: string
  aboutFacts: { number: string; text: string }[]
  editorialTitleLine1: string
  editorialTitleLine2: string
  editorialSubtitle1: string
  editorialSubtitle2: string
  consultationTitleLine1: string
  consultationTitleLine2: string
  consultationDescription: string
  galleryTitleNormal: string
  galleryTitleItalic: string
  galleryDescription: string
  galleryNote: string
  footerDescription: string
}

export interface CmsData {
  version: number
  updatedAt: string
  services: CmsServiceItem[]
  photos: ProjectPhoto[]
  editorialSelection: CmsEditorialItem[]
  contact: CmsContactConfig
  siteContent: CmsSiteContent
}

export const DEFAULT_EDITORIAL_SELECTION: CmsEditorialItem[] = [
  {
    id: 'ed-1',
    photoId: 'arsip-112',
    label: 'Permukaan jalan',
    alt: 'Permukaan jalan aspal di antara pepohonan, dokumentasi asli PJP arsip 112',
    position: '50% 57%',
  },
  {
    id: 'ed-2',
    photoId: 'arsip-035',
    label: 'Pekerjaan di lapangan',
    alt: 'Tim lapangan mengerjakan permukaan aspal dengan alat perata, arsip PJP 035',
    position: '50% 50%',
  },
  {
    id: 'ed-3',
    photoId: 'arsip-142',
    label: 'Pemadatan aspal',
    alt: 'Alat pemadat Sakai pada permukaan jalan aspal, arsip PJP 142',
    position: '50% 58%',
  },
  {
    id: 'ed-4',
    photoId: 'arsip-198',
    label: 'Pengaspalan area',
    alt: 'Pekerja dan alat pemadat di area pengaspalan, arsip PJP 198',
    position: '50% 50%',
  },
]

export const DEFAULT_SITE_CONTENT: CmsSiteContent = {
  brandNameFirst: 'CV CAMAR CERMELANG',
  brandNameStrong: 'Jasa pengaspalan cv camar cemerlang',
  heroKicker: 'JASA PENGASPALAN CV CAMAR CERMELANG',
  heroTitleLine1: 'Pengaspalan dan',
  heroTitleLine2: 'konstruksi jalan',
  heroDescription: 'Jasa pengaspalan CV Camar Cermelang melayani pengaspalan hotmix dan pemasangan paving block. Ceritakan kondisi lokasi dan rencana Anda.',
  heroImage: '/assets/pjp-preview/asphalt-access-preview.webp',
  heroImageAlt: 'Area jalan akses dengan permukaan beraspal.',
  servicesKicker: '01 / LAYANAN',
  servicesTitleLine1: 'Pekerjaan yang',
  servicesTitleLine2: 'kami tangani.',
  servicesDescription: 'Setiap lokasi punya kebutuhan yang berbeda. Kami menyesuaikan jenis pekerjaan dengan kondisi di lapangan.',
  aboutKicker: '02 / TENTANG KAMI',
  aboutTitleNormal: 'Kami mulai dari ',
  aboutTitleItalic: 'kondisi lapangan.',
  aboutDescription: 'Kami mulai dengan memahami kondisi jalan dan lahan, beban kendaraan, serta aliran air. Setelah itu, kami bahas cara pengerjaan yang sesuai dengan kebutuhan Anda.',
  aboutImage: '/assets/pjp-preview/road-roller-preview.webp',
  aboutImageAlt: 'Pemadatan jalan menggunakan road roller.',
  aboutFacts: [
    { number: '01', text: 'Mengenali kondisi lokasi' },
    { number: '02', text: 'Membahas cara pengerjaan' },
    { number: '03', text: 'Menjaga komunikasi selama pekerjaan' },
  ],
  editorialTitleLine1: 'Pengaspalan.',
  editorialTitleLine2: 'Dari dekat.',
  editorialSubtitle1: 'Dokumentasi pekerjaan jalan.',
  editorialSubtitle2: 'Permukaan, proses, dan orang-orang di lapangan. Pilihan dokumentasi asli CV Camar Cermelang.',
  consultationTitleLine1: 'Mulai dari',
  consultationTitleLine2: 'kondisi lokasi.',
  consultationDescription: 'Ceritakan pekerjaan yang Anda butuhkan. Kita bahas kondisi lapangan dan rencana pengerjaannya bersama.',
  galleryTitleNormal: 'Galeri ',
  galleryTitleItalic: 'Proyek.',
  galleryDescription: 'Arsip dokumentasi pekerjaan di lapangan. Pilih jenis pekerjaan atau telusuri seluruh foto yang tersedia.',
  galleryNote: 'Arsip dokumentasi pekerjaan jalan. Informasi lokasi, waktu pengerjaan, dan rincian teknis tiap foto belum dicantumkan.',
  footerDescription: 'Jasa pengaspalan CV Camar Cermelang.',
}

export function getDefaultCmsData(): CmsData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    services: SERVICES_LIST.map(service => {
      const ill = SERVICE_ILLUSTRATIONS[service.id]
      return {
        ...service,
        imageAlt: ill?.alt ?? service.title,
      }
    }),
    photos: [...PROJECT_PHOTOS],
    editorialSelection: [...DEFAULT_EDITORIAL_SELECTION],
    contact: {
      whatsappNumber: CONTACT.whatsappNumber,
      whatsappDisplay: CONTACT.whatsappDisplay,
      instagramUsername: CONTACT.instagramUsername,
      instagramUrl: CONTACT.instagramUrl,
      address: CONTACT.address,
      mapsEmbedUrl: CONTACT.mapsEmbedUrl,
      mapsLinkUrl: CONTACT.mapsLinkUrl,
    },
    siteContent: {
      ...DEFAULT_SITE_CONTENT,
      aboutFacts: DEFAULT_SITE_CONTENT.aboutFacts.map(item => ({ ...item })),
    },
  }
}

export function mergeCmsData(overrides?: Partial<CmsData> | null): CmsData {
  const defaults = getDefaultCmsData()
  if (!overrides || typeof overrides !== 'object') return defaults

  return {
    version: overrides.version ?? defaults.version,
    updatedAt: overrides.updatedAt ?? defaults.updatedAt,
    services: Array.isArray(overrides.services) && overrides.services.length > 0
      ? overrides.services
      : defaults.services,
    photos: Array.isArray(overrides.photos)
      ? overrides.photos
      : defaults.photos,
    editorialSelection: Array.isArray(overrides.editorialSelection) && overrides.editorialSelection.length > 0
      ? overrides.editorialSelection
      : defaults.editorialSelection,
    contact: overrides.contact
      ? { ...defaults.contact, ...overrides.contact }
      : defaults.contact,
    siteContent: overrides.siteContent
      ? {
        ...defaults.siteContent,
        ...overrides.siteContent,
        aboutFacts: Array.isArray(overrides.siteContent.aboutFacts) && overrides.siteContent.aboutFacts.length > 0
          ? overrides.siteContent.aboutFacts
          : defaults.siteContent.aboutFacts,
      }
      : defaults.siteContent,
  }
}
