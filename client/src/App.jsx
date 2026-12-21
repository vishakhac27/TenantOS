
import { Link } from 'react-router-dom';
import './App.css';

function App() {
  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-indigo-600">TenantOS</h1>

        <div className="flex gap-4">
          <Link to="/login" className="px-4 py-2 text-indigo-600">
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-indigo-600 px-5 py-2 text-white"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
        <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm text-indigo-600">
          SaaS & Identity Management Platform
        </span>

        <h2 className="mt-8 max-w-3xl text-4xl font-bold leading-tight text-slate-900 md:text-6xl">
          Manage Your Tenants.
          <span className="block text-indigo-600">
            Simplify Your Business.
          </span>
        </h2>

        <p className="mt-6 max-w-xl text-lg text-slate-500">
          A secure and centralized platform to manage organizations,
          users, roles and permissions — all in one place.
        </p>

        <div className="mt-8 flex gap-4">
          <Link
            to="/register"
            className="rounded-lg bg-indigo-600 px-7 py-3 font-medium text-white hover:bg-indigo-700"
          >
            Get Started
          </Link>

          <Link
            to="/login"
            className="rounded-lg border border-slate-300 bg-white px-7 py-3 font-medium text-slate-700"
          >
            Sign In
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white py-6 text-center text-sm text-slate-500">
        © 2026 TenantOS. All rights reserved.
      </footer>

    </div>
  );
}

export default App;
