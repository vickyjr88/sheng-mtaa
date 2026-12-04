import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { useScrollToTop } from './hooks/useScrollToTop'
import { usePageViewTracking } from './hooks/usePageViewTracking'
import { AboutPage } from './pages/AboutPage'
import { AccountPage } from './pages/AccountPage'
import { CartPage } from './pages/CartPage'
import { CheckoutCompletePage } from './pages/CheckoutCompletePage'
import { CheckoutPage } from './pages/CheckoutPage'
import { ContactPage } from './pages/ContactPage'
import { DealDetailPage } from './pages/DealDetailPage'
import { DealsPage } from './pages/DealsPage'
import { DonateCompletePage } from './pages/DonateCompletePage'
import { DonatePage } from './pages/DonatePage'
import { DownloadPage } from './pages/DownloadPage'
import { FaqPage } from './pages/FaqPage'
import { HomePage } from './pages/HomePage'
import { LegalPage } from './pages/LegalPage'
import { MchongoanoDetailPage } from './pages/MchongoanoDetailPage'
import { MchongoanosPage } from './pages/MchongoanosPage'
import { OrdersPage } from './pages/OrdersPage'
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
        <Route path="/" element={<HomePage />} />
        <Route path="/shengs" element={<ShengsPage />} />
        <Route path="/shengs/:slug" element={<ShengDetailPage />} />
        <Route path="/mchongoanos" element={<MchongoanosPage />} />
        <Route path="/mchongoanos/:id" element={<MchongoanoDetailPage />} />
        <Route path="/riengs" element={<RiengsPage />} />
        <Route path="/riengs/:id" element={<RiengDetailPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/checkout/complete" element={<CheckoutCompletePage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/donate" element={<DonatePage />} />
        <Route path="/donate/complete" element={<DonateCompletePage />} />
        <Route path="/deals" element={<DealsPage />} />
        <Route path="/deals/:slug" element={<DealDetailPage />} />
        <Route path="/faqs" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/terms" element={<LegalPage page="terms" />} />
        <Route path="/privacy" element={<LegalPage page="privacy" />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/me" element={<AccountPage />} />
        <Route path="/submit" element={<SubmitPage />} />
        <Route path="/users/:slug" element={<UserPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
