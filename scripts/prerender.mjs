import fs from 'node:fs/promises'
import { render, CONTACT, getWhatsAppUrl } from '../dist-ssr/entry-server.js'

const template = await fs.readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
if (!template.includes('<div id="root"></div>')) throw new Error('Prerender root placeholder is missing')

const fallback = `<noscript>
  <style>.minimal-header button,.minimal-site button,.project-filter-area{display:none!important}.pjp-static-navigation{position:relative}.minimal-header{position:relative}.minimal-hero{padding-top:48px}.project-gallery-section{padding-top:48px}</style>
  <nav class="pjp-static-navigation" aria-label="Navigasi tanpa JavaScript">
    <a href="/#beranda">Beranda</a><a href="/#layanan">Layanan</a><a href="/galeri-proyek">Galeri Proyek</a><a href="/#tentang">Tentang Kami</a><a href="/kontak">Kontak</a>
  </nav>
</noscript>`
const summary = `<noscript>
  <section id="ringkasan-manual" class="pjp-static-summary" aria-labelledby="ringkasan-manual-title"><div>
    <h2 id="ringkasan-manual-title">Tulis kebutuhan proyek</h2>
    <p>JavaScript sedang dinonaktifkan. Anda tetap bisa membaca layanan dan membuka foto proyek. Untuk menyiapkan konsultasi, lengkapi ringkasan di bawah lalu salin melalui menu perangkat.</p>
    <p>Ringkasan tidak dikirim otomatis. Setelah menyalinnya, buka <a href="${getWhatsAppUrl()}" target="_blank" rel="noopener noreferrer">WhatsApp CV Camar Cermelang: ${CONTACT.whatsappDisplay}</a> untuk memeriksa dan mengirim pesan.</p>
    <label for="ringkasan-manual-text">Ringkasan untuk konsultasi</label>
    <textarea id="ringkasan-manual-text" rows="9">Nama atau penanggung jawab:
Jenis pekerjaan:
Lokasi pekerjaan:
Perkiraan luas:
Rencana pengerjaan:
Keterangan: </textarea>
  </div></section>
</noscript>`

for (const pathname of ['/', '/galeri-proyek', '/kontak']) {
  let html = template.replace('<div id="root"></div>', `${fallback}<div id="root">${render(pathname)}</div>${summary}`)
  if (pathname === '/galeri-proyek') {
    html = html.replace(/<title>.*?<\/title>/, '<title>Galeri Proyek | CV Camar Cermelang</title>')
      .replace(/(name="description"\s+content=")[^"]*/, '$1Foto pengaspalan dan pekerjaan jalan CV Camar Cermelang. Lihat dokumentasi pekerjaan berdasarkan jenis layanan.')
      .replace(/(property="og:title"\s+content=")[^"]*/, '$1Galeri Proyek | CV Camar Cermelang')
      .replace(/(property="og:description"\s+content=")[^"]*/, '$1Dokumentasi foto pekerjaan pengaspalan dan konstruksi jalan CV Camar Cermelang.')
      .replace(/(property="og:url"\s+content=")[^"]*/, '$1https://putra-jaya-pratama.pages.dev/galeri-proyek')
      .replace(/(name="twitter:title"\s+content=")[^"]*/, '$1Galeri Proyek | CV Camar Cermelang')
      .replace(/(name="twitter:description"\s+content=")[^"]*/, '$1Dokumentasi pekerjaan pengaspalan dan konstruksi jalan CV Camar Cermelang.')
    await fs.mkdir(new URL('../dist/galeri-proyek/', import.meta.url), { recursive: true })
    // Vite's clean-URL fallback checks this file before the SPA index.
    await fs.writeFile(new URL('../dist/galeri-proyek.html', import.meta.url), html)
  } else if (pathname === '/kontak') {
    html = html.replace(/<title>.*?<\/title>/, '<title>Kontak & Lokasi | CV Camar Cermelang</title>')
      .replace(/(name="description"\s+content=")[^"]*/, '$1Hubungi CV Camar Cermelang — WhatsApp 088221189557, Jl. Balai Desa No.14, Polonia, Kec. Medan Polonia, Kota Medan, Sumatera Utara 20152.')
      .replace(/(property="og:title"\s+content=")[^"]*/, '$1Kontak & Lokasi | CV Camar Cermelang')
      .replace(/(property="og:description"\s+content=")[^"]*/, '$1Informasi kontak, WhatsApp, dan peta lokasi kantor CV Camar Cermelang di Medan Polonia.')
      .replace(/(property="og:url"\s+content=")[^"]*/, '$1https://putra-jaya-pratama.pages.dev/kontak')
      .replace(/(name="twitter:title"\s+content=")[^"]*/, '$1Kontak & Lokasi | CV Camar Cermelang')
      .replace(/(name="twitter:description"\s+content=")[^"]*/, '$1Informasi kontak dan peta lokasi kantor CV Camar Cermelang.')
    await fs.mkdir(new URL('../dist/kontak/', import.meta.url), { recursive: true })
    await fs.writeFile(new URL('../dist/kontak.html', import.meta.url), html)
  }
  const outUrl = pathname === '/'
    ? '../dist/index.html'
    : pathname === '/galeri-proyek'
      ? '../dist/galeri-proyek/index.html'
      : '../dist/kontak/index.html'
  await fs.writeFile(new URL(outUrl, import.meta.url), html)
  console.log(`Prerendered ${pathname}`)
}
