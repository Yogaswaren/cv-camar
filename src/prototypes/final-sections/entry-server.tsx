import { renderToString } from 'react-dom/server'
import { FinalSectionsPrototype } from './FinalSectionsPrototype'
import { CmsProvider } from '../../cms/CmsContext'
export const render = () => renderToString(<CmsProvider><FinalSectionsPrototype /></CmsProvider>)
