import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import GuestOnly from './components/GuestOnly.jsx';
import BusinessesPage from './pages/BusinessesPage.jsx';
import BusinessDetailPage from './pages/BusinessDetailPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import ProviderDashboardPage from './pages/ProviderDashboardPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route index element={<BusinessesPage />} />
        <Route path="businesses/:id" element={<BusinessDetailPage />} />

        {/* Only for people who are NOT logged in */}
        <Route element={<GuestOnly />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* Role-protected */}
        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route path="my-bookings" element={<MyBookingsPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['provider', 'admin']} />}>
          <Route path="provider" element={<ProviderDashboardPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
