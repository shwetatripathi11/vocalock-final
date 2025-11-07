import { useEffect, useState } from "react";

const ApproveRequests = () => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5001/api/requests/pending")
      .then((res) => res.json())
      .then((data) => setRequests(data.requests || []))
      .catch(() => setRequests([]));
  }, []);

  const handleAction = (id, action) => {
    fetch(`http://localhost:5001/api/requests/${id}/${action}`, {
      method: "POST"
    })
      .then(() => {
        setRequests(reqs => reqs.filter(r => r._id !== id));
      })
      .catch(() => {});
  };

  return (
    <div>
      <h2>Approve Requests</h2>
      {requests.length === 0 ? (
        <p>No requests found.</p>
      ) : (
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Type</th><th>Action</th></tr></thead>
          <tbody>
            {requests.map(req => (
              <tr key={req._id}>
                <td>{req.name}</td>
                <td>{req.email}</td>
                <td>{req.type}</td>
                <td>
                  <button onClick={() => handleAction(req._id, "approve")}>Approve</button>
                  <button onClick={() => handleAction(req._id, "reject")}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ApproveRequests;
