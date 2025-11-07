import { useEffect, useState } from "react";

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const STATUS_COLOR = {
  present: "#4CAF50",
  absent: "#f44336",
  late: "#FF9800",
  leave: "#2196F3",
  future: "#9E9E9E",
  "": "#E0E0E0",
};

function AdminMasterCalendar() {
  const [rows, setRows] = useState([]);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  //const [year] = useState(new Date().getFullYear());
  //const [month] = useState(new Date().getMonth()); // month is 0-based

  useEffect(() => {
    fetch(`http://localhost:5001/api/attendance/admin-month-summary?year=${year}&month=${month}`)
      .then(res => res.json())
      .then(data => {
        setRows(data.users || []);
      });
  }, [year, month]);

  return (
    <div style={{ padding: 40 }}>
        <div style={{display: 'flex', gap: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 16}}>
  <select value={month} onChange={e => setMonth(Number(e.target.value))} style={{padding: 7, fontSize: 15, borderRadius: 6}}>
    {[...Array(12)].map((_,i)=>
      <option value={i} key={i}>
        {new Date(0, i).toLocaleString('default', {month: 'long'})}
      </option>
    )}
  </select>
  <select value={year} onChange={e => setYear(Number(e.target.value))} style={{padding: 7, fontSize: 15, borderRadius: 6}}>
    {Array.from({length: 7},(_,i)=>now.getFullYear()-3+i).map(y=>
      <option value={y} key={y}>{y}</option>
    )}
  </select>
</div>

      <h2 style={{
        textAlign: 'center',
        margin: 10,
        color: '#273c75',
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: 1
      }}>
        Master Attendance Calendar ({year}, {month + 1})
      </h2>
      <div style={{
        background: '#fff',
        borderRadius: 14,
        boxShadow: '0 2px 20px #b0bec54a',
        width: '98%',
        margin: '22px auto 0',
        overflowX: 'auto'
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontFamily: 'inherit',
          fontSize: 15,
          minWidth: 600
        }}>
          <thead>
            <tr>
              <th style={{
                background: '#2980b9',
                color: '#fff',
                padding: "12px 8px",
                fontWeight: 900,
                fontSize: 17,
                borderRight: '2px solid #fff'
              }}>
                Date
              </th>
              {rows.map(user => (
                <th key={user.email} style={{
                  background: '#2980b9',
                  color: '#fff',
                  padding: "10px 5px",
                  fontSize: 16,
                  fontWeight: 700,
                  minWidth: 120
                }}>
                  <div>{user.name}</div>
                  <div style={{ fontSize: 12, color: '#B2DFDB' }}>{user.email}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map(day => (
              <tr key={day}>
                <td style={{
                  background: day % 2 === 0 ? '#E0EDFA' : '#F2F8FF',
                  color: '#273c75',
                  fontWeight: 700,
                  textAlign: 'center',
                  padding: "10px 5px"
                }}>{day}</td>
                {rows.map(user => (
                 <td
                 key={user.email + '-' + day}
                 style={{
                 background: user.statusPerDay[day]
                 ? STATUS_COLOR[user.statusPerDay[day]]
                  : '#ECEFF1',
                 color: user.statusPerDay[day] ? '#fff' : '#789',
                 textAlign: "center",
                 fontWeight: 'bold',
                 fontSize: 18,
                 borderRadius: 6,
                 padding: "6px 10px"
                  }}
                 >
                {user.statusPerDay[day]? user.statusPerDay[day][0]?.toUpperCase(): (<span style={{color: "#B0BEC5",fontWeight: 500,fontSize: "17px",opacity: 0.7}}>•</span>
)}
                 </td>
                 
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{
        marginTop: 24,
        textAlign: 'center',
        fontSize: 15,
        color: '#546E7A'
      }}>
        <span style={{ background: '#4CAF50', color: '#fff', borderRadius: 5, padding: "2px 8px", marginRight: 8 }}>P</span>Present&nbsp;
        <span style={{ background: '#f44336', color: '#fff', borderRadius: 5, padding: "2px 8px", marginRight: 8 }}>A</span>Absent&nbsp;
        <span style={{ background: '#FF9800', color: '#fff', borderRadius: 5, padding: "2px 8px", marginRight: 8 }}>L</span>Late&nbsp;
        <span style={{ background: '#2196F3', color: '#fff', borderRadius: 5, padding: "2px 8px" }}>L</span>Leave
      </div>
    </div>
  );
  
}

export default AdminMasterCalendar;
