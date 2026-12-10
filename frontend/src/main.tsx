import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { AuthProvider, RequireRole } from './auth'
import { Shell } from './components'
import { Landing } from './pages/Landing'
import { AuthPage } from './pages/AuthPage'
import { Dashboard, Queue } from './pages/Lists'
import { Apply } from './pages/Apply'
import { Detail } from './pages/Detail'
import { ProductsAdmin } from './pages/ProductsAdmin'
import { UsersAdmin } from './pages/UsersAdmin'
import './style.css'

export function App() {
  return <BrowserRouter><AuthProvider><Shell><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/dashboard" element={<RequireRole role="APPLICANT"><Dashboard /></RequireRole>} />
    <Route path="/apply" element={<RequireRole role="APPLICANT"><Apply /></RequireRole>} />
    <Route path="/apply/:id" element={<RequireRole role="APPLICANT"><Apply /></RequireRole>} />
    <Route path="/applications/:id" element={<RequireRole role="APPLICANT"><Detail /></RequireRole>} />
    <Route path="/officer" element={<RequireRole role="OFFICER"><Queue /></RequireRole>} />
    <Route path="/officer/:id" element={<RequireRole role="OFFICER"><Detail officer /></RequireRole>} />
    <Route path="/admin/products" element={<RequireRole role="ADMIN"><ProductsAdmin /></RequireRole>} />
    <Route path="/admin/users" element={<RequireRole role="ADMIN"><UsersAdmin /></RequireRole>} />
    <Route path="*" element={<div className="container-main py-20"><h1>Page not found</h1><a href="/">Back to home</a></div>} />
  </Routes></Shell></AuthProvider></BrowserRouter>
}

if (document.getElementById('root')) ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
