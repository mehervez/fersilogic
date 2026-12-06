import "@/App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { Layout } from "@/components/site/Layout";
import Home from "@/pages/Home";
import { ServicesPage, ServiceDetail, IndustriesPage } from "@/pages/Services";
import { AboutPage, AIShieldPage } from "@/pages/About";
import { InsightsPage, ArticlePage } from "@/pages/Insights";
import ContactPage from "@/pages/Contact";
import ReadinessPage from "@/pages/Readiness";
import ReviewSubmitPage from "@/pages/ReviewSubmit";
import { PrivacyNoticePage, TermsPage } from "@/pages/Legal";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import { SERVICES } from "@/data/site";

const basename = window.location.hostname.endsWith(".github.io") ? "/fersilogic" : "/";

const NotFound = () => (
  <div data-testid="not-found-page" className="max-w-3xl mx-auto px-5 py-32">
    <p className="eyebrow text-[#D5AE68]">404</p>
    <h1 className="mt-4 font-display text-5xl font-extrabold">Page not found</h1>
    <Link to="/" className="mt-8 inline-block link-underline font-semibold">Return home</Link>
  </div>
);

function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<ServicesPage />} />
          {SERVICES.map((s) => <Route key={s.slug} path={`/${s.slug}`} element={<ServiceDetail slug={s.slug} />} />)}
          <Route path="/industries" element={<IndustriesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/insights/:slug" element={<ArticlePage />} />
          <Route path="/the-ai-shield" element={<AIShieldPage />} />
          <Route path="/iso-27001-readiness" element={<ReadinessPage />} />
          <Route path="/the-ai-shield/review" element={<ReviewSubmitPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-notice" element={<PrivacyNoticePage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
      <Toaster position="top-center" richColors />
    </BrowserRouter>
  );
}

export default App;
