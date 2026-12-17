import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/unbounded/700.css'
import '@fontsource/unbounded/800.css'
import '@fontsource/unbounded/900.css'
import '@fontsource-variable/plus-jakarta-sans'
import './styles.css'

const esDemo = new URLSearchParams(window.location.search).get('demo') === 'cartas'
const cargar = esDemo ? import('./DemoCartas.jsx') : import('./App.jsx')

cargar.then(({ default: Pantalla }) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Pantalla />
    </StrictMode>,
  )
})
