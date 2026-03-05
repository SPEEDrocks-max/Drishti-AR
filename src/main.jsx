import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Import integrations for AR/3D model viewing
import '../integrations/integrations/init-integrations.js'
import '../sih-integrations/integrations/init-integrations.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
