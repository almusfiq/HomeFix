import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { I18nProvider } from './context/I18nContext';
import { DirectoryProvider } from './context/DirectoryContext';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { Layout } from './components/layout/Layout';
import { RequireRole } from './components/auth/RequireRole';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { AreasPage } from './pages/AreasPage';
import { AreaDetailPage } from './pages/AreaDetailPage';
import { TechnicianProfilePage } from './pages/TechnicianProfilePage';
import { ShopProfilePage } from './pages/ShopProfilePage';
import { GuidesPage } from './pages/GuidesPage';
import { GuideDetailPage } from './pages/GuideDetailPage';
import { HowItWorksPage, PricingPage } from './pages/PricingAndHowItWorksPages';
import {
  ClaimProfilePage,
  JoinTechnicianPage,
  RegisterShopPage,
} from './pages/PartnerPages';
import { AboutPage, ContactPage, FaqPage } from './pages/InfoPages';
import {
  NotFoundPage,
  PrivacyPage,
  TermsPage,
  WarrantyPolicyPage,
} from './pages/LegalPages';
import { LoginPage } from './pages/LoginPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CustomerDashboardPage } from './pages/dashboards/CustomerDashboardPage';
import { TechnicianDashboardPage } from './pages/dashboards/TechnicianDashboardPage';
import { ShopDashboardPage } from './pages/dashboards/ShopDashboardPage';
import { AdminDashboardPage } from './pages/dashboards/AdminDashboardPage';

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  return (
    <I18nProvider>
      <AuthProvider>
        <AppDataProvider>
          <DirectoryProvider>
            <BrowserRouter>
              {mapsQuotaExceeded && (
                <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
                  <span>
                    Google Maps Platform quota reached. If you are the app owner, visit{' '}
                    <a
                      href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold text-amber-950 hover:text-amber-800"
                    >
                      maps developer site
                    </a>{' '}
                    for instructions to update your account.
                  </span>
                </div>
              )}
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/services/:slug" element={<ServiceDetailPage />} />
                  <Route path="/areas" element={<AreasPage />} />
                  <Route path="/areas/:slug" element={<AreaDetailPage />} />
                  <Route path="/technicians/:id" element={<TechnicianProfilePage />} />
                  <Route path="/shops/:id" element={<ShopProfilePage />} />
                  <Route path="/guides" element={<GuidesPage />} />
                  <Route path="/guides/:slug" element={<GuideDetailPage />} />
                  <Route path="/pricing" element={<PricingPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/join-technician" element={<JoinTechnicianPage />} />
                  <Route path="/register-shop" element={<RegisterShopPage />} />
                  <Route path="/claim-profile" element={<ClaimProfilePage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/warranty-policy" element={<WarrantyPolicyPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/admin" element={<AdminLoginPage />} />
                  <Route
                    path="/dashboard/customer"
                    element={
                      <RequireRole role="customer">
                        <CustomerDashboardPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/technician"
                    element={
                      <RequireRole role="technician">
                        <TechnicianDashboardPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/shop"
                    element={
                      <RequireRole role="shop">
                        <ShopDashboardPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/admin"
                    element={
                      <RequireRole role="admin">
                        <AdminDashboardPage />
                      </RequireRole>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </DirectoryProvider>
        </AppDataProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
