export const CONTACT = {
  whatsappNumber: '6288221189557',
  whatsappDisplay: '088221189557',
  instagramUsername: '@pengaspalanmedan_cvcamar',
  instagramUrl: 'https://www.instagram.com/pengaspalanmedan_cvcamar?dmpr=MW01ejJkNmYzbjN5ZQ==',
  address: 'Jl. Balai Desa No.14, Polonia, Kec. Medan Polonia, Kota Medan, Sumatera Utara 20152',
  mapsEmbedUrl: 'https://www.google.com/maps?q=Jl.+Balai+Desa+No.14,+Polonia,+Kec.+Medan+Polonia,+Kota+Medan,+Sumatera+Utara+20152&output=embed',
  mapsLinkUrl: 'https://www.google.com/maps/search/?api=1&query=Jasa+Pengaspalan+CV.+Camar+Cemerlang+Jl.+Balai+Desa+No.14+Polonia+Medan',
} as const

export function getWhatsAppUrl(message = '') {
  const clean = CONTACT.whatsappNumber.replace(/[^0-9]/g, '').replace(/^0/, '62')
  const base = `https://wa.me/${clean}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
