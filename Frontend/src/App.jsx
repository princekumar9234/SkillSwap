import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { AdminRoute, GuestOnlyRoute, StudentRoute } from './components/common/ProtectedRoute';

import DashboardLayout from './components/layout/DashboardLayout';
import AdminLayout from './components/layout/AdminLayout';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ExploreSkills from './pages/ExploreSkills';
import StudentPublicProfile from './pages/StudentPublicProfile';

import StudentDashboard from './pages/student/StudentDashboard';
import MyProfile from './pages/student/MyProfile';
import MySkills from './pages/student/MySkills';
import LearningRequests from './pages/student/LearningRequests';
import Connections from './pages/student/Connections';
import Messages from './pages/student/Messages';
import Wishlist from './pages/student/Wishlist';
import ReviewsRatings from './pages/student/ReviewsRatings';
import Settings from './pages/student/Settings';

import AdminOverview from './pages/admin/AdminOverview';
import AdminStudents from './pages/admin/AdminStudents';
import AdminSkills from './pages/admin/AdminSkills';
import AdminCategories from './pages/admin/AdminCategories';
import AdminRequests from './pages/admin/AdminRequests';
import AdminReviews from './pages/admin/AdminReviews';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                borderRadius: '12px',
                background: '#0f172a',
                color: '#fff',
                fontSize: '13px',
              },
            }}
          />

          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<ExploreSkills />} />
            <Route path="/students/:id" element={<StudentPublicProfile />} />

            <Route
              path="/login"
              element={
                <GuestOnlyRoute>
                  <Login />
                </GuestOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestOnlyRoute>
                  <Register />
                </GuestOnlyRoute>
              }
            />

            {/* Protected Student Dashboard */}
            <Route
              path="/dashboard"
              element={
                <StudentRoute>
                  <DashboardLayout />
                </StudentRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="profile" element={<MyProfile />} />
              <Route path="skills" element={<MySkills />} />
              <Route path="requests" element={<LearningRequests />} />
              <Route path="connections" element={<Connections />} />
              <Route path="messages" element={<Messages />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="reviews" element={<ReviewsRatings />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Protected Admin Panel */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminOverview />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="skills" element={<AdminSkills />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="requests" element={<AdminRequests />} />
              <Route path="reviews" element={<AdminReviews />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
