import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Spinner } from './components/Spinner'
import { useScrollToTop } from './hooks/useScrollToTop'
import { usePageViewTracking } from './hooks/usePageViewTracking'
import { HomePage } from './pages/HomePage'

// Every page but the home page is its own chunk, loaded when first visited,
// so the first load only downloads the app shell and the page it shows.
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })))
const AccountPage = lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })))
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })))
const CheckoutCompletePage = lazy(() => import('./pages/CheckoutCompletePage').then((m) => ({ default: m.CheckoutCompletePage })))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })))
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })))
const DealDetailPage = lazy(() => import('./pages/DealDetailPage').then((m) => ({ default: m.DealDetailPage })))
const DealsPage = lazy(() => import('./pages/DealsPage').then((m) => ({ default: m.DealsPage })))
const DonateCompletePage = lazy(() => import('./pages/DonateCompletePage').then((m) => ({ default: m.DonateCompletePage })))
const DonatePage = lazy(() => import('./pages/DonatePage').then((m) => ({ default: m.DonatePage })))
const DownloadPage = lazy(() => import('./pages/DownloadPage').then((m) => ({ default: m.DownloadPage })))
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })))
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })))
const MchongoanoDetailPage = lazy(() => import('./pages/MchongoanoDetailPage').then((m) => ({ default: m.MchongoanoDetailPage })))
const MchongoanosPage = lazy(() => import('./pages/MchongoanosPage').then((m) => ({ default: m.MchongoanosPage })))
const OrdersPage = lazy(() => import('./pages/OrdersPage').then((m) => ({ default: m.OrdersPage })))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })))
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })))
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const RiengDetailPage = lazy(() => import('./pages/RiengDetailPage').then((m) => ({ default: m.RiengDetailPage })))
const RiengsPage = lazy(() => import('./pages/RiengsPage').then((m) => ({ default: m.RiengsPage })))
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })))
const ShengDetailPage = lazy(() => import('./pages/ShengDetailPage').then((m) => ({ default: m.ShengDetailPage })))
const ShengsPage = lazy(() => import('./pages/ShengsPage').then((m) => ({ default: m.ShengsPage })))
const SignInPage = lazy(() => import('./pages/SignInPage').then((m) => ({ default: m.SignInPage })))
const SignUpPage = lazy(() => import('./pages/SignUpPage').then((m) => ({ default: m.SignUpPage })))
const SubmitPage = lazy(() => import('./pages/SubmitPage').then((m) => ({ default: m.SubmitPage })))
const UserPage = lazy(() => import('./pages/UserPage').then((m) => ({ default: m.UserPage })))
const WishlistPage = lazy(() => import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage })))

export function App() {
  usePageViewTracking()
  useScrollToTop()

  return (
    <Layout>
      <Suspense fallback={<Spinner />}>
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
      </Suspense>
    </Layout>
  )
}
