type ServiceIllustration = {
  file: string
  alt: string
}

// Custom PJP artwork. Files share an 800x640 canvas and a 400x320 variant.
export const SERVICE_ILLUSTRATIONS: Record<string, ServiceIllustration> = {
  'asphalt-hotmix': {
    file: 'asphalt-hotmix',
    alt: 'Ilustrasi alat penghampar aspal hotmix berwarna oranye.',
  },
  'paving-block': {
    file: 'paving-block',
    alt: 'Ilustrasi paving block abu-abu dengan palu karet oranye.',
  },
}
