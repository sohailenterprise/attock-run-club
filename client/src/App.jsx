import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/authSlice';
import { useTheme } from './hooks/useTheme';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastContainer } from './components/ui/Toast';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/HomePage';
import { RacesPage } from './pages/RacesPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WeeklyRunsPage } from './pages/WeeklyRunsPage';
import { AdventuresPage } from './pages/AdventuresPage';
import { PhotosPage } from './pages/PhotosPage';
import { ShopPage } from './pages/ShopPage';
import { BlogPage, LeaderboardPage, AiCoachPage, LoginPage, VerifyEmailPage, ResetPasswordPage, LegalPage } from './pages/CommunityPages';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  useTheme();
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);

  useEffect(() => {
    if (token) {
      dispatch(fetchMe());
    }
  }, [token, dispatch]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/races" element={<RacesPage />} />
            <Route path="/attock-marathon" element={<RacesPage marathonOnly />} />
            <Route path="/event/:slug" element={<EventDetailPage />} />
            <Route path="/cart" element={<CheckoutPage cartView />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/weekly-runs" element={<WeeklyRunsPage />} />
            <Route path="/weekly-runs/:slug" element={<WeeklyRunsPage />} />
            <Route path="/adventures" element={<AdventuresPage />} />
            <Route path="/adventures/:slug" element={<AdventuresPage />} />
            <Route path="/photos" element={<PhotosPage />} />
            <Route path="/photos/event/:slug" element={<PhotosPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:slug" element={<ShopPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/community" element={<BlogPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/ai-coach" element={<AiCoachPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/about"
              element={
                <LegalPage
                  title="About Attock Run Club"
                  summary="Founded to bring structured, inclusive running to Attock, Kamra Cantt, Hazro, Hasan Abdal, Attock Khurd, and Ghazi Barotha. Every week we host 5 free paced sessions and organize the flagship Attock Marathon."
                />
              }
            />
            <Route
              path="/privacy-policy"
              element={
                <LegalPage
                  title="Privacy Policy"
                  summary="Attock Run Club protects your CNIC, emergency contact, and timing data. Passwords are hashed with bcryptjs and never exposed in API responses."
                />
              }
            />
            <Route
              path="/terms"
              element={
                <LegalPage
                  title="Terms & Conditions"
                  summary="Race entries and BIB numbers (ARC-XXXX) are non-transferable. Participants must follow marshals and medical sweep instructions."
                />
              }
            />
            <Route
              path="/refund-policy"
              element={
                <LegalPage
                  title="Refund Policy"
                  summary="Race tickets may be transferred to another edition up to 14 days prior to race day. Adventure trips offer 50% refund up to 72 hours before departure."
                />
              }
            />
          </Route>

          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
