import { useState } from "react";
import PropTypes from "prop-types";

export default function AddSalary({ onCancel }) {
  const initialState = {
    email: "",
    name: "",
    amount: "",
    bonus: "",
    status: "Not Paid",
    date: ""
  };
  const [form, setForm] = useState(initialState);
  const [message, setMessage] = useState("");

  function handleChange(e) {
    setForm(f => ({
      ...f,
      [e.target.name]: e.target.value
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    fetch("http://localhost:5001/salary/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    }).then(res => res.json())
      .then(() => {
        setMessage("Salary Added");
        setForm(initialState);
        setTimeout(() => setMessage(""), 1500);
      });
  }

  function handleCancel(e) {
    e.preventDefault();
    setForm(initialState);
    setMessage("");
    if (onCancel) onCancel();
  }

  return (
    <div style={{
      maxWidth: 390,
      margin: "36px auto",
      background: "#fff",
      borderRadius: "16px",
      padding: "32px 32px 30px 32px",
      boxShadow: "0 6px 36px #e9edf6c0, 0 2px 12px #bfc2cc50"
    }}>
      <h2 style={{
        marginBottom: 23,
        fontWeight: 800,
        fontSize: 25,
        letterSpacing: ".6px",
        color: "#232b3b",
        textAlign: "center"
      }}>Add Salary Record</h2>
      <form onSubmit={handleSubmit} autoComplete="off">
        {/* ...fields... same as earlier... */}
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Email:</label>
          <input name="email" type="email" required value={form.email} onChange={handleChange} style={inputStyle} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Name:</label>
          <input name="name" required value={form.name} onChange={handleChange} style={inputStyle} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Amount:</label>
          <input name="amount" type="number" required min="0" value={form.amount} onChange={handleChange} style={inputStyle} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Bonus:</label>
          <input name="bonus" value={form.bonus} onChange={handleChange} style={inputStyle} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Status:</label>
          <select name="status" value={form.status} onChange={handleChange} style={{ ...inputStyle, cursor: "pointer" }}>
            <option value="Paid">Paid</option>
            <option value="Not Paid">Not Paid</option>
          </select>
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Date:</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} style={inputStyle} />
        </div>
        <div style={{ display: "flex", gap: 11, alignItems: "center" }}>
          <button type="submit" style={buttonStyle}>Add Salary</button>
          <button type="button" onClick={handleCancel} style={{ ...buttonStyle, background: "#ededed", color: "#222", border: "1.4px solid #bac7d5" }}>Cancel</button>
        </div>
        {message && (
          <div style={{
            marginTop: 20,
            color: "#45b85b",
            fontWeight: 700,
            textAlign: "center",
            fontSize: 18,
            letterSpacing: ".05em"
          }}>{message}</div>
        )}
      </form>
    </div>
  );
}
AddSalary.propTypes = {
    onCancel: PropTypes.func
};

const labelStyle = {
  display: "block",
  marginBottom: 5,
  color: "#313b4e",
  fontWeight: 700,
  fontSize: 16
};
const inputStyle = {
  display: "block",
  width: "100%",
  padding: "8.5px 12px",
  border: "1.7px solid #d7dde4",
  borderRadius: 7,
  fontSize: 15,
  fontWeight: 500,
  letterSpacing: ".02em",
  marginTop: 2
};
const buttonStyle = {
  padding: "10px 28px",
  borderRadius: 7,
  background: "#2563eb",
  fontWeight: 700,
  fontSize: 16,
  color: "#fff",
  border: "none",
  cursor: "pointer",
  boxShadow: "0 1px 10px #c9dafe2c"
};
