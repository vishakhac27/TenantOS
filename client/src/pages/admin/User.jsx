
import { useEffect, useState } from "react";
import { Page } from "../../components/common/ui.jsx";
import { apiRequest } from "../../services/api";
import { getAllRoles } from "../../services/roleService";
import {
  getInvitations,
  createInvitation,
  deleteInvitation,
} from "../../services/invitationService";
import "./User.css";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [invitations, setInvitations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  const [sending, setSending] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, roleData, invitationData] =
        await Promise.all([
          apiRequest("/users"),
          getAllRoles(),
          getInvitations(),
        ]);

      setUsers(userResponse.data.users || []);
      setRoles(roleData);
      setInvitations(invitationData);
    } catch (err) {
      console.error("Users page error:", err);
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();

    try {
      setSending(true);
      setError("");
      setSuccess("");

      await createInvitation({
        email: email.trim().toLowerCase(),
        roleId,
      });

      setEmail("");
      setRoleId("");
      setShowInvite(false);
      setSuccess("Invitation sent successfully!");

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to send invitation");
    } finally {
      setSending(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this invitation?")) {
      return;
    }

    try {
      setError("");
      await deleteInvitation(id);

      setInvitations((previous) =>
        previous.filter((invitation) => invitation.id !== id)
      );

      setSuccess("Invitation cancelled successfully.");
    } catch (err) {
      setError(err.message || "Failed to cancel invitation");
    }
  };

  const pendingCount = invitations.filter(
    (invitation) => invitation.status === "pending"
  ).length;

  return (
    <Page title="Users" note="Manage your team members, roles and invitations.">

      <div className="users-page">

        {/* Page actions */}
        <div className="users-toolbar">
          <div>
            <h2>Team Management</h2>
            <p>Manage employee access to your workspace.</p>
          </div>

          <button
            className="users-invite-btn"
            onClick={() => {
              setShowInvite(!showInvite);
              setError("");
              setSuccess("");
            }}
          >
            <span>＋</span>
            {showInvite ? "Close Form" : "Invite User"}
          </button>
        </div>

        {error && <div className="users-alert error">{error}</div>}
        {success && <div className="users-alert success">{success}</div>}

        {/* Invitation Form */}
        {showInvite && (
          <div className="users-card invite-card">
            <div className="users-card-heading">
            
              <div>
                <h3>Invite a Team Member</h3>
                <p>Send an invitation to join your organization.</p>
              </div>
            </div>

            <form className="invite-form" onSubmit={handleInvite}>
              <div className="invite-field">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="employee@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="invite-field">
                <label>Assign Role</label>
                <select
                  value={roleId}
                  onChange={(e) => setRoleId(e.target.value)}
                  required
                >
                  <option value="">Select a role</option>
                  {roles
                    .filter(
                      (role) => role.name.toLowerCase() !== "admin"
                    )
                    .map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                </select>
              </div>

              <button
                type="submit"
                className="invite-submit"
                disabled={sending}
              >
                {sending ? "Sending..." : "Send Invitation"}
              </button>
            </form>

            <div className="invite-note">
              <span>ⓘ</span>
              The invited person will receive an email with a secure link
              to create their account.
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="users-stats">
          <div className="users-stat-card">
          
            <div>
              <span>Total Users</span>
              <strong>{loading ? "—" : users.length}</strong>
            </div>
          </div>

          <div className="users-stat-card">
        
            <div>
              <span>Active Users</span>
              <strong>
                {loading
                  ? "—"
                  : users.filter((user) => user.status === "active").length}
              </strong>
            </div>
          </div>

          <div className="users-stat-card">
          
            <div>
              <span>Pending Invitations</span>
              <strong>{loading ? "—" : pendingCount}</strong>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="users-card">
          <div className="users-section-heading">
            <div>
              <h3>Team Members</h3>
              <p>People who have access to your organization.</p>
            </div>
            <span className="users-count">{users.length} Users</span>
          </div>

          <div className="users-table-wrap">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Account Type</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="users-empty">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td className="user-name">{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className="role-badge">
                          {user.roleName || "Not assigned"}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${user.status}`}>
                          {user.status}
                        </span>
                      </td>
                      <td>{user.isOwner ? "Owner" : "Member"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="users-empty">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invitations Table */}
        <div className="users-card">
          <div className="users-section-heading">
            <div>
              <h3>Invitations</h3>
              <p>Track invitations sent to new team members.</p>
            </div>
            <span className="users-count">
              {invitations.length} Invitations
            </span>
          </div>

          <div className="users-table-wrap">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Email Address</th>
                  <th>Assigned Role</th>
                  <th>Status</th>
                  <th>Expires On</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="users-empty">
                      Loading invitations...
                    </td>
                  </tr>
                ) : invitations.length > 0 ? (
                  invitations.map((invitation) => (
                    <tr key={invitation.id}>
                      <td className="user-name">{invitation.email}</td>
                      <td>{invitation.roleName}</td>
                      <td>
                        <span className={`status-badge ${invitation.status}`}>
                          {invitation.status}
                        </span>
                      </td>
                      <td>
                        {new Date(invitation.expiresAt).toLocaleDateString(
                          "en-IN"
                        )}
                      </td>
                      <td>
                        {invitation.status === "pending" ? (
                          <button
                            className="cancel-invite"
                            onClick={() => handleCancel(invitation.id)}
                          >
                            Cancel
                          </button>
                        ) : (
                          <span className="no-action">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="users-empty">
                      No invitations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </Page>
  );
}
