import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { useScrollToTop } from './hooks/useScrollToTop'
import { usePageViewTracking } from './hooks/usePageViewTracking'
import { AboutPage } from './pages/AboutPage'
import { MchongoanoDetailPage } from './pages/MchongoanoDetailPage'
import { MchongoanosPage } from './pages/MchongoanosPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { ProductsPage } from './pages/ProductsPage'
import { ProfilePage } from './pages/ProfilePage'
import { RiengDetailPage } from './pages/RiengDetailPage'
import { RiengsPage } from './pages/RiengsPage'
import { SearchPage } from './pages/SearchPage'
import { ShengDetailPage } from './pages/ShengDetailPage'
import { ShengsPage } from './pages/ShengsPage'
import { SignInPage } from './pages/SignInPage'
import { SignUpPage } from './pages/SignUpPage'
import { SubmitPage } from './pages/SubmitPage'
import { UserPage } from './pages/UserPage'
import { WishlistPage } from './pages/WishlistPage'

export function App() {
  usePageViewTracking()
  useScrollToTop()

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ShengsPage />} />
        <Route path="/shengs" element={<ShengsPage />} />
        <Route path="/shengs/:slug" element={<ShengDetailPage />} />
        <Route path="/mchongoanos" element={<MchongoanosPage />} />
        <Route path="/mchongoanos/:id" element={<MchongoanoDetailPage />} />
        <Route path="/riengs" element={<RiengsPage />} />
        <Route path="/riengs/:id" element={<RiengDetailPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/submit" element={<SubmitPage />} />
        <Route path="/users/:slug" element={<UserPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
