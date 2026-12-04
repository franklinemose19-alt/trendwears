import { useEffect } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { captureReferralFromUrl } from '@/utils/referral'
import StoreLayout from '@/layouts/StoreLayout'
import AdminLayout from '@/layouts/AdminLayout'
import MiraAdminLayout from '@/layouts/MiraAdminLayout'
import MiraLanding from '@/pages/MiraLanding'
import Home from '@/pages/Home'
import Shop from '@/pages/Shop'
import Saved from '@/pages/Saved'
import Cart from '@/pages/Cart'
import ProductDetails from '@/pages/ProductDetails'
import About from '@/pages/About'
import Contact from '@/pages/Contact'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminProducts from '@/pages/admin/AdminProducts'
import AdminOrders from '@/pages/admin/AdminOrders'
import AdminAnalytics from '@/pages/admin/AdminAnalytics'
import AdminGrowth from '@/pages/admin/AdminGrowth'
import AdminSettings from '@/pages/admin/AdminSettings'
import BusinessList from '@/pages/mira-admin/BusinessList'
import ProtectedRoute from '@/components/ProtectedRoute'
import MiraProtectedRoute from '@/components/MiraProtectedRoute'

function NotFound() {
  return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b140f] px-5 text-center text-[#e8e8e6]">
      <h1 className="font-display text-2xl">Page not found</h1>
      <p className="mt-2 text-white/60">That page doesn't exist.</p>
            <Link to="/" className="mt-6 rounded-full bg-[#c6f432] px-6 py-3 text-sm font-semibold text-black hover:bg-[#d6ff52]">
        Go to MIRA home
      </Link>
    </div>
  )
}

export default function App() {
  // A link like /?ref=ABCD1234 is remembered, so the referral survives signup (and confirming an email).
  useEffect(() => { captureReferralFromUrl() }, [])

  return (
    <Routes>
      <Route path="/" element={<MiraLanding />} />

      <Route path="/store/:slug" element={<StoreLayout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="saved" element={<Saved />} />
        <Route path="cart" element={<Cart />} />
        <Route path="product/:id" element={<ProductDetails />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="growth" element={<AdminGrowth />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route
        path="/mira-admin"
        element={
          <MiraProtectedRoute>
            <MiraAdminLayout />
          </MiraProtectedRoute>
        }
      >
        <Route index element={<BusinessList />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
