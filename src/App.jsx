import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import ContactSection from './components/ContactSection'
import Home from './pages/Home'
import About from './pages/About'
import Portfolio from './pages/Portfolio'
import Developer from './pages/Developer'
import Ugc from './pages/Ugc'

// The globe's code only downloads when someone opens this page
const StudyAbroad = lazy(() => import('./pages/StudyAbroad'))

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/ugc" element={<Ugc />} />
        <Route
          path="/study-abroad"
          element={
            <Suspense fallback={<main style={{ minHeight: '100vh' }} />}>
              <StudyAbroad />
            </Suspense>
          }
        />
        <Route path="/model" element={<Portfolio />} />
        <Route path="/developer" element={<Developer />} />
        {/* Keeps old links to /portfolio working */}
        <Route path="/portfolio" element={<Navigate to="/developer" replace />} />
      </Routes>
      <ContactSection />
    </BrowserRouter>
  )
}
