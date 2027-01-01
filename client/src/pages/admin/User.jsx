
import { useEffect, useState } from "react";
import { Page } from "../../components/common/ui.jsx";
import { apiRequest } from "../../services/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);

        const response = await apiRequest("/users");

        setUsers(response.data.users || []);
      } catch (err) {
        console.error("Users API error:", err);
        setError(err.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <Page title="Users" note="Add, edit and manage employees.">

      <div className="db-card db-scroll">
        {loading && <p>Loading users...</p>}

        {error && <p style={{ color: "red" }}>{error}</p>}

        {!loading && !error && (
          <table>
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
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.roleName || "Not assigned"}</td>
                    <td>{user.status}</td>
                    <td>{user.isOwner ? "Owner" : "Member"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

    </Page>
  );
}
