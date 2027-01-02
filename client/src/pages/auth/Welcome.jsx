import { useNavigate } from 'react-router-dom';
import { currentUser, logout } from './authStore.js';

export default function Welcome() {
  const navigate = useNavigate();
  const user = currentUser();

  const signOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <main className="split-form" style={{ minHeight: '100vh' }}>
      <div className="card auth center">
        <h1>Welcome, {user.name}</h1>
        <p className="muted">{user.company} · {user.workspace}.tenantos.io</p>
        <button type="button" className="btn primary lg block" onClick={signOut}>Log out</button>
      </div>
    </main>
  );
}