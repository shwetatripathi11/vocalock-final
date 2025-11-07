import { useEffect, useState } from "react";
import {
  FaUserFriends, FaEnvelope, FaCalendarAlt, FaRupeeSign, FaCheckCircle,
  FaGift, FaRegCalendar, FaTools
} from "react-icons/fa";
import "./AdminDashboard.css";

function toMonth(date) {
  if (!date) return "";
  let d = new Date(date);
  return d.toLocaleString('default', { month: 'short', year: 'numeric' });
}

export default function ManageSalaries() {
  const [salaries, setSalaries] = useState([]);
  const [filter, setFilter] = useState("");
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [selectedMonth, setSelectedMonth] = useState("");
  const [sortKey, setSortKey] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [modal, setModal] = useState(false);

  const monthOptions = Array.from(
    new Set(
      salaries
        .map(s => s.month || (s.date ? toMonth(s.date) : null))
        .filter(Boolean)
    )
  );

  useEffect(() => {
    fetch("http://localhost:5001/salary")
      .then(res => res.json())
      .then(data => setSalaries(data.salaries ?? []));
  }, []);

  const filtered = salaries
    .filter(s => s.name?.toLowerCase().includes(filter.toLowerCase()) ||
                 s.email?.toLowerCase().includes(filter.toLowerCase()))
    .filter(s => !selectedMonth || ((s.month || toMonth(s.date)) === selectedMonth));

  const sorted = [...filtered].sort((a, b) => {
    if (!sortKey) return 0;
    let av = a[sortKey] || (sortKey === "month" ? toMonth(a.date) : "");
    let bv = b[sortKey] || (sortKey === "month" ? toMonth(b.date) : "");
    if (av < bv) return -1 * sortOrder;
    if (av > bv) return 1 * sortOrder;
    return 0;
  });
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  function handleDelete(id) {
    if (!window.confirm("Confirm delete?")) return;
    fetch(`http://localhost:5001/salary/${id}`, { method: "DELETE" })
      .then(() => setSalaries(salaries.filter(s => s._id !== id)));
  }

  function handleEdit(sal) {
    setEditId(sal._id);
    setEditForm({ ...sal });
    setModal(true);
  }

  function handleChange(e) {
    setEditForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleUpdate(e) {
    e.preventDefault();
    fetch(`http://localhost:5001/salary/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    })
      .then(res => res.json())
      .then(updated => {
        setSalaries(salaries.map(s => (s._id === editId ? updated.salary : s)));
        setEditId(null);
        setModal(false);
      });
  }

  function exportCSV() {
    if (!filtered.length) return;
    const headers = Object.keys(filtered[0]);
    const rows = filtered.map(obj => headers.map(h => `"${obj[h] ?? ""}"`).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const url = URL.createObjectURL(new Blob([csv]));
    const a = document.createElement("a");
    a.href = url; a.download = "salaries.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  function changeSort(key) {
    if (sortKey === key) setSortOrder(order => -order);
    else { setSortKey(key); setSortOrder(1); }
  }

  return (
    <div className="salary-panel" style={{
      background: "linear-gradient(135deg,#f9faff 65%,#e9edf6 100%)",
      minHeight: 470,
      padding: "36px 4vw",
      boxShadow: "0 8px 60px #cbcfe9, 0 2px 8px #3b445033"
    }}>
      <div style={{
        display: "flex", justifyContent: "center", alignItems:"center",
        marginBottom: 34
      }}>
        <span style={{
          fontWeight: 900,
          fontSize: 35,
          fontFamily: "'Montserrat','Poppins',Arial,sans-serif",
          letterSpacing: ".7px",
          color: "#222e3c",
          background: "#ffffffee",
          borderRadius: "14px",
          boxShadow: "0 3px 20px #f4f7fe",
          padding: "13px 46px",
          border: "2px solid #e9edf6"
        }}>
          Manage Salaries
        </span>
      </div>
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 18 }}>
        <input
          type="text"
          placeholder="Search by name or email"
          value={filter}
          onChange={e => { setFilter(e.target.value); setPage(1); }}
          style={{
            width: 260, fontSize: 17,
            border: "2px solid #dadada", borderRadius: 8,
            padding: "9px 16px", fontFamily: "inherit", color: "#1a1a1a",
            background:"#fff"
          }}
        />
        <select value={selectedMonth}
          onChange={e=>{setSelectedMonth(e.target.value); setPage(1);}}
          style={{
            color: "#233", fontWeight:700, fontSize:17,
            background: "#f6f7fa", border:"2px solid #e3e4e8", borderRadius:8, padding:"9px 12px"
          }}>
          <option value="">All Months</option>
          {monthOptions.map(m => (
            <option key={m} value={m} style={{ color: "#192339", fontWeight:"bold"}}>{m}</option>
          ))}
        </select>
        <button onClick={exportCSV}
          style={{
            background: "#212531",
            color: "#fff", border: "none", borderRadius: 8,
            padding: "10px 25px", fontSize:18,
            letterSpacing:".4px", fontWeight:700,
            boxShadow:"0 2px 9px #b4bfc833"
          }}>
          Export CSV
        </button>
      </div>
      <table className="salary-table" style={{
        fontFamily: "'Montserrat', 'Poppins', Arial, sans-serif",
        fontSize: "16px",
        borderCollapse:'collapse',
        marginBottom:17,
        borderRadius:12,
        overflow:"hidden",
        boxShadow: "0 3px 22px #dee2ed, 0 1.5px 4px #fff"
      }}>
        <thead>
          <tr>
            <th style={{
              background: "#23242b", color:"#fff", fontWeight:800, fontSize:16, letterSpacing:".1em", cursor:"pointer", borderRight:"2px solid #ededf5", minWidth:110, padding:"10px 8px"
            }} onClick={()=>changeSort("name")}>
              <FaUserFriends style={{fontSize:'1.05em',marginBottom:"-2px",marginRight:5}} />
              Employee {sortKey==="name" && (sortOrder===1 ? "↑":"↓")}
            </th>
            <th style={{
              background: "#2c3037", color:"#fff", fontWeight:800, fontSize:16, cursor:"pointer", borderRight:"2px solid #ededf5", minWidth:110, padding:"10px 8px"
            }} onClick={()=>changeSort("email")}>
              <FaEnvelope style={{fontSize:'1em',marginBottom:"-1.5px",marginRight:5}} />
              Email {sortKey==="email" && (sortOrder===1 ? "↑":"↓")}
            </th>
            <th style={{
              background: "#23242b", color:"#fff", fontWeight:800, fontSize:16, cursor:"pointer", borderRight:"2px solid #ededf5", minWidth:110, padding:"10px 8px"
            }} onClick={()=>changeSort("month")}>
              <FaCalendarAlt style={{fontSize:'0.98em',marginBottom:"-1.5px",marginRight:5}} />
              Month {sortKey==="month" && (sortOrder===1 ? "↑":"↓")}
            </th>
            <th style={{
              background: "#33363e", color:"#fff", fontWeight:800, fontSize:16, cursor:"pointer", borderRight:"2px solid #ededf5", minWidth:95, padding:"10px 8px"
            }} onClick={()=>changeSort("amount")}>
              <FaRupeeSign style={{fontSize:'0.95em',marginBottom:"-1.5px",marginRight:5}} />
              Amount {sortKey==="amount" && (sortOrder===1 ? "↑":"↓")}
            </th>
            <th style={{
              background: "#36454f", color:"#fff", fontWeight:800, fontSize:16, cursor:"pointer", borderRight:"2px solid #ededf5", minWidth:105, padding:"10px 8px"
            }} onClick={()=>changeSort("status")}>
              <FaCheckCircle style={{fontSize:'1.05em',marginBottom:"-1.5px",marginRight:5}} />
              Status {sortKey==="status" && (sortOrder===1 ? "↑":"↓")}
            </th>
            <th style={{
              background: "#23242b", color:"#fff", fontWeight:800, fontSize:16, cursor:"pointer", borderRight:"2px solid #ededf5", minWidth:100, padding:"10px 8px"
            }} onClick={()=>changeSort("bonus")}>
              <FaGift style={{fontSize:'0.95em',marginBottom:"-1.5px",marginRight:5}} />
              Bonus {sortKey==="bonus" && (sortOrder===1 ? "↑":"↓")}
            </th>
            <th style={{
              background: "#2c3039", color:"#fff", fontWeight:800, fontSize:16, cursor:"pointer", borderRight:"2px solid #ededf5", minWidth:95, padding:"10px 8px"
            }} onClick={()=>changeSort("date")}>
              <FaRegCalendar style={{fontSize:'1em',marginBottom:"-1.5px",marginRight:5}} />
              Date {sortKey==="date" && (sortOrder===1 ? "↑":"↓")}
            </th>
            <th style={{
              background: "#292b34", color:"#fff", fontWeight:800, fontSize:16, minWidth:98, padding:"10px 8px"
            }}>
              <FaTools style={{fontSize:'0.98em',marginBottom:"-1.5px",marginRight:5}} />
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
        {paginated.length === 0 && (
          <tr>
            <td colSpan={8}
              style={{ textAlign: "center", fontWeight:700, fontSize:19, color:"#7b1fa2", background:"#f4f6fb" }}>
              No records found.</td></tr>
        )}
        {paginated.map(sal =>
          editId === sal._id && modal ? (
            <tr key={sal._id}>
              <td colSpan={8}>
                <div className="job-popup" style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <div className="popup-content" style={{maxWidth:360,margin:"0 auto"}}>
                    <h2>Edit Salary</h2>
                    <form onSubmit={handleUpdate}>
                      <input className="popup-input" name="name" value={editForm.name} onChange={handleChange} />
                      <input className="popup-input" name="email" value={editForm.email} onChange={handleChange} />
                      <input className="popup-input" name="month" value={editForm.month || toMonth(editForm.date)} onChange={handleChange} />
                      <input className="popup-input" name="amount" value={editForm.amount} onChange={handleChange} />
                      <select className="popup-select" name="status" value={editForm.status} onChange={handleChange}>
                        <option value="Paid">Paid</option>
                        <option value="Not Paid">Not Paid</option>
                      </select>
                      <input className="popup-input" name="bonus" value={editForm.bonus} onChange={handleChange} />
                      <input className="popup-input" name="date" value={editForm.date} onChange={handleChange} />
                      <div className="popup-actions">
                        <button className="popup-button save-button" type="submit">Save</button>
                        <button className="popup-button cancel-button" type="button" onClick={()=>{setModal(false);setEditId(null);}}>Cancel</button>
                      </div>
                    </form>
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            <tr key={sal._id}>
              <td>{sal.name}</td>
              <td>{sal.email}</td>
              <td>{sal.month || toMonth(sal.date)}</td>
              <td>₹{sal.amount}</td>
              <td>
                <span style={{
                  color: sal.status === "Paid" ? "#fff" : "#3876d2",
                  background: sal.status === "Paid" ? "#292b34" : "#f1f4ff",
                  padding: "3px 18px", borderRadius: 13, fontWeight: 700
                }}>{sal.status || "Not Paid"}</span>
              </td>
              <td>{sal.bonus || "-"}</td>
              <td>{sal.date ? sal.date.substring(0, 10) : ""}</td>
              <td>
                <button className="popup-button edit-button" onClick={() => handleEdit(sal)}>Edit</button>
                <button className="popup-button delete-btn" onClick={() => handleDelete(sal._id)} style={{ marginLeft: 4 }}>Delete</button>
              </td>
            </tr>
          )
        )}
        </tbody>
      </table>
      {totalPages > 1 &&
        <div style={{marginTop:16, textAlign: "right"}}>
          Page:
          {[...Array(totalPages)].map((_,i)=> (
            <button
              key={i}
              onClick={()=>setPage(i+1)}
              className={`salary-pagination-btn${page===i+1 ? " active" : ""}`}
              style={{
                background: page===i+1 ? "#23242b" : "#f4f6fb",
                color: page===i+1 ? "#fff" : "#1b1b2b",
                marginLeft:10, fontWeight:700, fontSize:16, borderRadius:20, border:"none", padding:"6px 14px", boxShadow:"0 2px 8px #2a304060"
              }}
            >{i+1}</button>
          ))}
        </div>
      }
    </div>
  );
}
