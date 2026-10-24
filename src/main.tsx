import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { track } from './lib/jb'

// Errores de JavaScript en producción: se registran como evento (máx. 3 por visita) para detectar roturas
let errs = 0
const report = (msg: string, src?: string) => {
  if (errs++ >= 3) return
  try {
    track('js_error', { msg: String(msg).slice(0, 180), src: String(src || '').slice(0, 120), path: location.pathname.slice(0, 100) })
  } catch {
    /* nada */
  }
}
window.addEventListener('error', (e) => report(e.message, e.filename))
window.addEventListener('unhandledrejection', (e) => report(String((e as PromiseRejectionEvent).reason)))

createRoot(document.getElementById("root")!).render(<App />);
