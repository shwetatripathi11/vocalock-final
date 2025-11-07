import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || 'd95801c9cdebfcb012652e14fe6307b856606b1f96190627d0f0a12eff97a4b510499fe88b7c72f3349b6d261abda41ca69beb8bc08be810421698aefe2539cc';

export default async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ error: "No token" });

    const token = header.replace("Bearer ", "");
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.isActive === false) {
      return res.status(401).json({ error: "Session expired or account inactive" });
    }

    req.user = user; // Attach to request for further routes
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token or no longer valid" });
  }
}
