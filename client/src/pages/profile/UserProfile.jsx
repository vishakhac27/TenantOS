
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../../services/userService';
import './UserProfile.css';

function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError('');

        const userData = await getCurrentUser();

        setUser(userData?.user || userData || null);
      } catch (err) {
        if (
          err.status === 401 ||
          err.message === 'User account is unavailable'
        ) {
          localStorage.removeItem('tenantos_access_token');
          localStorage.removeItem('tenantos_subdomain');

          navigate('/login', { replace: true });
          return;
        }

        setError(err.message || 'Unable to load profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  if (loading) {
    return (
      <div className="profile-message">
        Loading your profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-message profile-error">
        {error}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-message">
        User details not found.
      </div>
    );
  }

  // User information
  const fullName = user.name || 'Name not available';
  const email = user.email || 'Email not available';

  // User initials
  const initials = fullName
    .split(' ')
    .filter((part) => part.length > 0)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Role information
  const roleName =
    user.roleId?.name ||
    user.role?.name ||
    (typeof user.role === 'string' ? user.role : null) ||
    'Not assigned';

  // Account status
  const accountStatus = user.status || 'Not available';

  const statusClass =
    user.status === 'active'
      ? 'status-active'
      : user.status
        ? 'status-disabled'
        : '';

  // Account type
  const accountType = user.isOwner ? 'Owner' : 'Member';

  // Joined date
  const joinedDate =
    user.createdAt &&
    !isNaN(new Date(user.createdAt).getTime())
      ? new Date(user.createdAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : 'Not available';

  return (
    <div className="profile-page">

      {/* Page heading */}
      <div className="profile-header">
        <div>
          <span className="profile-tag"></span>
          <h1>My <em>Profile</em></h1>
          <p>View your personal account information.</p>
        </div>
      </div>

      {/* Main profile card */}
      <div className="profile-card">

        {/* User introduction */}
        <div className="profile-main">
          <div className="profile-avatar">
            {initials || 'U'}
          </div>

          <div className="profile-identity">
            <h2>{fullName}</h2>
            <p>{email}</p>

            <span className="profile-role">
              {roleName}
            </span>
          </div>
        </div>

        <div className="profile-divider"></div>

        {/* Account information */}
        <h3>Account Information</h3>

        <div className="profile-details">

          <div className="profile-detail">
            <span>Full Name</span>
            <strong>{fullName}</strong>
          </div>

          <div className="profile-detail">
            <span>Email Address</span>
            <strong>{email}</strong>
          </div>

          <div className="profile-detail">
            <span>Role</span>
            <strong>{roleName}</strong>
          </div>

          <div className="profile-detail">
            <span>Account Status</span>
            <strong className={statusClass}>
              {accountStatus}
            </strong>
          </div>

          <div className="profile-detail">
            <span>Account Type</span>
            <strong>{accountType}</strong>
          </div>

          <div className="profile-detail">
            <span>Joined On</span>
            <strong>{joinedDate}</strong>
          </div>

        </div>
      </div>
    </div>
  );
}

export default UserProfile;
