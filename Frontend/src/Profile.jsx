
import { Link, useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const savedUser = localStorage.getItem("shopmateCurrentUser");
  const user = savedUser ? JSON.parse(savedUser) : null;

  function handleLogout() {
    localStorage.removeItem("shopmateToken");
    localStorage.removeItem("shopmateCurrentUser");
    navigate("/login");
  }

  if (!user) {
    return (
      <div className="profile-container">
        <h2>Please Login First</h2>
        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>My Profile</h2>

        <div className="profile-avatar">
          {user.name?.charAt(0).toUpperCase()}
        </div>

        <h3>{user.name}</h3>

        <p>
          <strong>Email:</strong> {user.email}
        </p>

        <p>
          <strong>Account Type:</strong> {user.role}
        </p>

        <div className="profile-links">
          <Link to="/">Continue Shopping</Link>
          <Link to="/orders">My Orders</Link>
        </div>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Profile;
