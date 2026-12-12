import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import '@fontsource/commit-mono/400.css'
import '@fontsource/commit-mono/700.css'
import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
