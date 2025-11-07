import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    type: { type: String, required: true }, // e.g. "leave", "registration"
    status: { type: String, default: "pending" }, // pending/approved/rejected
    requestedAt: { type: Date, default: Date.now }
    // More fields can be added as per your app
});

const Request = mongoose.model('Request', requestSchema);

export default Request;
