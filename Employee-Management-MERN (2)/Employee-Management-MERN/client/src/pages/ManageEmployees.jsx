import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const getInitials = (first, last) => {
  return (
    ((first && first[0]) || "") + ((last && last[0]) || "")
  ).toUpperCase();
};

const ManageEmployees = () => {
  const [employees, setEmployees] = useState([]);

  // Centralized fetch for refreshing table data
  const refreshList = () => {
    fetch("http://localhost:5001/api/employees")
      .then((res) => res.json())
      .then((data) => setEmployees(data.employees || []))
      .catch(() => setEmployees([]));
  };

  // Load initial employee list
  useEffect(() => {
    refreshList();
  }, []);

  // Action handlers for enable, disable, delete
  const handleDisable = async (id) => {
    await fetch(`http://localhost:5001/api/employees/disable/${id}`, { method: "POST" });
    refreshList();
  };

  const handleEnable = async (id) => {
    await fetch(`http://localhost:5001/api/employees/enable/${id}`, { method: "POST" });
    refreshList();
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this user? This action will remove the user and all related data.');
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://localhost:5001/api/employees/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to delete user');
      }

      alert('User deleted successfully');
      refreshList();
    } catch (error) {
      console.error('Delete error:', error);
      alert(error.message || 'Failed to delete user');
    }
  };

  return (
    <div className="employees-table-container">
      <div style={{
        fontSize: 24, fontWeight: 500, marginBottom: 18,
        letterSpacing: ".3px", color: "#152347"
      }}>Manage Employees</div>
      <table className="employees-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(e => (
            <tr key={e._id}>
              <td>
                <div style={{display:"flex", alignItems:"center", gap:13}}>
                  {e.image 
                    ? (
                      <img 
                        className="emp-avatar"
                        src={e.image}
                        alt="emp"
                        onError={ev => {ev.target.onerror=null; ev.target.style.display='none';}}
                        style={{marginRight: 6}}
                      />
                    ) : (
                      <span className="emp-avatar">{getInitials(e.firstname, e.lastname)}</span>
                    )
                  }
                  <span>
                    {(e.firstname || "") + " " + (e.lastname || "")}
                  </span>
                </div>
              </td>
              <td>{e.email}</td>
              <td><span className="badge-emp">{e.role}</span></td>
              <td>
                <span className={e.isApproved ? "badge-emp status-approved" : "badge-emp status-pending"}>
                  {e.isApproved ? "Approved" : "Pending"}
                </span>
              </td>
              <td>
                {e.createdAt ? new Date(e.createdAt).toLocaleString() : "-"}
              </td>
              <td>
                <button 
                  className="employees-action-btn disable-btn"
                  onClick={() => handleDisable(e._id)}
                  disabled={!e.isApproved || !e.isActive}
                >
                  Disable
                </button>
                <button 
                  className="employees-action-btn enable-btn"
                  onClick={() => handleEnable(e._id)}
                  disabled={e.isApproved || e.isActive}
                >
                  Enable
                </button>
                <button 
                  className="employees-action-btn delete-btn"
                  onClick={() => handleDelete(e._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageEmployees;
