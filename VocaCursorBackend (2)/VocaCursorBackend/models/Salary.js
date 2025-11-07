import mongoose from 'mongoose';

const salarySchema = new mongoose.Schema({
    email: { type: String, required: true },
    name: { type: String },
    amount: { type: Number, required: true },
    bonus: { type: Number, default: 0 },          // <--- Add this line
    status: { type: String, default: "notpaid" }, // <--- Add this line
    date: { type: Date, required: true },         // <--- Add this line (ISO string: chart/table need
    // add more fields as per your use-case
});

const Salary = mongoose.model('Salary', salarySchema);

export default Salary;
