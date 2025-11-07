import express from 'express';
import Request from '../models/Request.js'; // Create Mongoose model as per your schema

const router = express.Router();

router.get('/pending', async (req, res) => {
  const requests = await Request.find({status: "pending"});
  res.json({requests});
});
router.post('/:id/approve', async (req, res) => {
  await Request.findByIdAndUpdate(req.params.id, {status: "approved"});
  res.json({success: true});
});
router.post('/:id/reject', async (req, res) => {
  await Request.findByIdAndUpdate(req.params.id, {status: "rejected"});
  res.json({success: true});
});
export default router;
