import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SessionTick } from './components/SessionTick'
import { DisplayPage } from './pages/DisplayPage'
import { HomePage } from './pages/HomePage'
import { RemotePage } from './pages/RemotePage'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <SessionTick />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/display" element={<DisplayPage />} />
        <Route path="/remote" element={<RemotePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
