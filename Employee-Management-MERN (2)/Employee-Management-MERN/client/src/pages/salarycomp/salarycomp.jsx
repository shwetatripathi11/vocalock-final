import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './salarycomp.css';
import { Chart } from "react-google-charts";

const Salarycomp = (email) => {
    const remail = email.email;
    const navigate = useNavigate();
    const [currentSalary, setCurrentSalary] = useState({});
    const [salaryHistory, setSalaryHistory] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const userEmail = localStorage.getItem('email');

    useEffect(() => {
        if (!userEmail) { navigate('/'); }
    }, [userEmail, navigate]);

    useEffect(() => {
        const checkAdminStatus = async () => {
            try {
                const response = await fetch("http://localhost:5001/isadmin", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: userEmail }),
                });
                if (!response.ok) { throw new Error('Failed to check admin.'); }
                const data = await response.json();
                if (data.isAdmin) { setIsAdmin(true); }
            } catch (error) { console.error("Error checking admin status:", error); }
        };
        checkAdminStatus();
    }, [userEmail]);

    const fetchSalaryData = useCallback(async () => {
        try {
            const currentResponse = await fetch(`http://localhost:5001/salary`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: remail }),
            });
            if (!currentResponse.ok) { throw new Error('Failed to get salary1.'); }
            const currentData = await currentResponse.json();
            setCurrentSalary(currentData);

            const historyResponse = await fetch(`http://localhost:5001/salary/history`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: remail }),
            });
            if (!historyResponse.ok) { throw new Error('Failed to get salary2.'); }
            const historyData = await historyResponse.json();
            setSalaryHistory(historyData);
        } catch (error) { console.error('Error fetching salary:', error); }
    }, [remail]);

    useEffect(() => { fetchSalaryData(); }, [fetchSalaryData]);
     
      // Filter table to show only one entry per month/year: (keep last or first as you like)
      const uniqueSalaryHistory = [];
      const seen = new Set();
      for (let i = salaryHistory.length - 1; i >= 0; i--) {
          const item = salaryHistory[i];
          const key = `${new Date(item.date).getFullYear()}-${new Date(item.date).getMonth()}`;
          if (!seen.has(key)) {
              uniqueSalaryHistory.unshift(item); // keep the latest
              seen.add(key);
          }
      }
      
    const chartData = [
        ["Month", "Salary", "Bonus"],
        ...uniqueSalaryHistory.map((item) => [
            item.date ? new Date(item.date) : new Date(),
            Number(item.amount) || 0,
            Number(item.bonus) || 0,
        ]),
    ];

    const chartOptions = {
        title: "Salary and Bonus Overview",
        hAxis: { title: "Month" },
        vAxis: { title: "Amount" },
        legend: { position: "bottom" },
        colors: ["#4285F4", "#EA4335"],
    };
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(date);
    };

    const handleMark = (date) => {
        // ... unchanged ...
        const markpresent = async () => {
            try {
                const currentResponse = await fetch(`http://localhost:5001/salary/status`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ adminemail: userEmail, email: remail, date: date }),
                });
                if (!currentResponse.ok) { throw new Error('Failed to mark as present'); }
            } catch (error) {
                console.error('Error fetching salary:', error);
            }
        };
        markpresent();
        fetchSalaryData();
    };

  

    return (
        <div className="salary-dashboard">
            <div className="current-salary">
                <h2>Current Month&apos;s Salary</h2>
                <p>
                    <strong>Amount:</strong> ₹{Number(currentSalary.amount || 0).toLocaleString("en-IN")}
                </p>
                <p>
                    <strong>Bonus:</strong>{" "}
                    <span className={currentSalary.bonus < 0 ? "negative" : ""}>
                        ₹{Number(currentSalary.bonus || 0).toLocaleString("en-IN")}
                    </span>
                </p>
                <p>
                    <strong>Status:</strong> {currentSalary.status || "-"}
                </p>
                <p>
                    <strong>Total:</strong> ₹{(Number(currentSalary.amount || 0) + Number(currentSalary.bonus || 0)).toLocaleString("en-IN")}
                </p>
            </div>
            <div className="salary-table">
                <h3>Salary History</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Bonus</th>
                            <th>Status</th>
                            <th>Total</th>
                            {isAdmin && <th>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {uniqueSalaryHistory.map((item) => (
                            <tr key={item._id || `${item.date}-${item.amount}`}>
                                <td>{formatDate(item.date)}</td>
                                <td>₹{Number(item.amount || 0).toLocaleString("en-IN")}</td>
                                <td className={item.bonus < 0 ? "negative" : ""}>₹{Number(item.bonus || 0).toLocaleString("en-IN")}</td>
                                <td>{item.status || "-"}</td>
                                <td>₹{(Number(item.amount || 0) + Number(item.bonus || 0)).toLocaleString("en-IN")}</td>
                                {isAdmin && item.status === 'notpaid' && (
                                    <td>
                                        <button onClick={() => handleMark(item.date)}>Mark Paid</button>
                                    </td>
                                )}
                                {isAdmin && item.status === 'paid' && (
                                    <td>State Paid</td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="salary-chart">
                <Chart
                    chartType="ColumnChart"
                    data={chartData}
                    options={chartOptions}
                    width="100%"
                    height="400px"
                />
            </div>
        </div>
    )
}

export default Salarycomp;
