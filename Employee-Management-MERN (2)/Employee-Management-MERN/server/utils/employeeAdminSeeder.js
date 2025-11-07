import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Employees } from '../models/Employees.js';

// Load environment variables
dotenv.config({ path: './.env' });

async function seedEmployeeAdmin() {
  try {
    console.log('🌱 Starting employee admin seeding...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Employees.findOne({ email: 'admin@vocalock.com' });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists, skipping creation');
      return;
    }

    // Create admin user in employees collection
    console.log('👤 Creating admin user in employees collection...');
    const adminEmployee = new Employees({
      firstname: "Admin",
      lastname: "Leader", 
      email: "admin@vocalock.com",
      password: "admin123",
      role: "admin",
      allsalary: [
        { amount: 5000, bonus: 500, date: new Date("2024-01-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 200, date: new Date("2024-02-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 300, date: new Date("2024-03-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 400, date: new Date("2024-04-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 300, date: new Date("2024-05-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 200, date: new Date("2024-06-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 300, date: new Date("2024-07-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 500, date: new Date("2024-08-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 400, date: new Date("2024-09-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 300, date: new Date("2024-10-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 200, date: new Date("2024-11-01T19:00:00.000Z"), status: "paid" },
        { amount: 5000, bonus: 500, date: new Date("2024-12-01T19:00:00.000Z"), status: "paid" }
      ],
      attendance: [
        { date: new Date("2024-11-01"), status: "present" },
        { date: new Date("2024-11-02"), status: "absent" },
        { date: new Date("2024-11-05"), status: "present" },
        { date: new Date("2024-11-08"), status: "late" },
        { date: new Date("2024-11-15"), status: "present" },
        { date: new Date("2024-12-01"), status: "present" },
        { date: new Date("2024-12-02"), status: "present" },
        { date: new Date("2024-12-03"), status: "absent" },
        { date: new Date("2024-12-04"), status: "present" },
        { date: new Date("2024-12-05"), status: "present" },
        { date: new Date("2024-12-10"), status: "leave" },
        { date: new Date("2024-12-11"), status: "present" },
        { date: new Date("2024-12-12"), status: "present" },
        { date: new Date("2024-12-20"), status: "present" },
        { date: new Date("2024-12-25"), status: "absent" },
        { date: new Date("2025-01-01"), status: "requested" },
        { date: new Date("2025-01-02"), status: "present" },
        { date: new Date("2025-01-05"), status: "late" },
        { date: new Date("2025-01-10"), status: "present" },
        { date: new Date("2025-01-15"), status: "present" },
        { date: new Date("2025-01-22"), status: "leave" },
        { date: new Date("2025-01-23"), status: "requested" }
      ],
      isApproved: true,
      phone: "1234567890",
      job: "System Administrator",
      dateOfJoining: "2024-01-01",
      image: "/images/admin.jpg"
    });

    await adminEmployee.save();
    console.log(`✅ Admin employee created: ${adminEmployee.email}`);

    console.log('🎉 Employee admin seeding completed successfully!');
    console.log('\n🔑 Admin credentials:');
    console.log(`Email: admin@vocalock.com`);
    console.log(`Password: admin123`);

  } catch (error) {
    console.error('❌ Employee admin seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

seedEmployeeAdmin();
