import React, { useState } from 'react'
import { Settings } from 'lucide-react'
import './minimal-industrial.css'
import './project-gallery.css'
import './inquiry-modal.css'
import './admin/admin.css'
import { MinimalIndustrial } from './MinimalIndustrial'
import { GalleryPage } from './GalleryPage'
import { ContactPage } from './ContactPage'
import { AdminPage } from './admin/AdminPage'
import { InquiryModal } from './components/InquiryModal'
import { FloatingWhatsApp } from './components/FloatingWhatsApp'
import { CmsProvider, useCms } from './cms/CmsContext'

const AppContent: React.FC<{ pathname?: string }> = ({ pathname }) => {
  const { isAdminAuthenticated } = useCms()
  const [isInquiryOpen, setIsInquiryOpen] = useState(false)
  const [defaultInquiryService, setDefaultInquiryService] = useState<string | undefined>()

  const currentPath = (
    pathname ?? (typeof window === 'undefined' ? '/' : window.location.pathname)
  ).replace(/\/+$/, '') || '/'

  const isAdminPage = currentPath === '/admin'
  const isGalleryPage = currentPath === '/galeri-proyek'
  const isContactPage = currentPath === '/kontak'

  const handleOpenInquiry = (serviceName?: string) => {
    setDefaultInquiryService(serviceName)
    setIsInquiryOpen(true)
  }

  if (isAdminPage) {
    return <AdminPage />
  }

  return (
    <>
      {isGalleryPage ? (
        <GalleryPage onOpenInquiry={handleOpenInquiry} />
      ) : isContactPage ? (
        <ContactPage onOpenInquiry={handleOpenInquiry} />
      ) : (
        <MinimalIndustrial onOpenInquiry={handleOpenInquiry} />
      )}
      <InquiryModal
        isOpen={isInquiryOpen}
        defaultService={defaultInquiryService}
        onClose={() => setIsInquiryOpen(false)}
      />
      <FloatingWhatsApp isInquiryOpen={isInquiryOpen} />
      {isAdminAuthenticated && (
        <a href="/admin" className="pjp-floating-admin-pill" aria-label="Buka Panel Admin">
          <Settings size={15} aria-hidden="true" /> Kelola Web (Admin)
        </a>
      )}
    </>
  )
}

export const App: React.FC<{ pathname?: string }> = ({ pathname }) => (
  <CmsProvider>
    <AppContent pathname={pathname} />
  </CmsProvider>
)

export default App
