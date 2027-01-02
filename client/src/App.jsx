import { Routes, Route, Navigate } from 'react-router-dom';
import Landing, { FeaturePage } from './pages/Landing.jsx';
import Register from './pages/auth/Register.jsx';
import Login from './pages/auth/Login.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import Welcome from './pages/auth/Welcome.jsx';
import { hasAccounts, currentUser } from './pages/auth/authStore.js';

// no account yet -> register first, otherwise login
function Start() {
  return <Navigate to={hasAccounts() ? '/login' : '/register'} replace />;
}

// only a logged-in user can open this page
function Protected({ children }) {
  return currentUser() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/features/:slug" element={<FeaturePage />} />
      <Route path="/start" element={<Start />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/app" element={<Protected><Welcome /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}