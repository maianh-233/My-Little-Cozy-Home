import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import './styles/index.css'
import { App } from './app/App'
import { useGameStore } from './stores/gameStore'

// Chỉ khi chạy dev: mở store ra console để thử nghiệm (ví dụ tua nhanh cây lớn).
if (import.meta.env.DEV) {
  Object.assign(window, { __cozy: useGameStore })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
