import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/cdac/User.js';
import Embedding from '../models/cdac/Embedding.js';
import AuthLog from '../models/cdac/AuthLog.js';
import LivenessLog from '../models/cdac/LivenessLog.js';
import AirflowJob from '../models/cdac/AirflowJob.js';

// Load environment variables
dotenv.config({ path: './.env' });

// Sample data
const sampleUsers = [
  {
    name: 'John Doe',
    email: 'john.doe@example.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'user',
    status: 'active'
  },
  {
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'user',
    status: 'active'
  },
  {
    name: 'Alice Johnson',
    email: 'alice.johnson@example.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'user',
    status: 'active'
  },
  {
    name: 'Bob Wilson',
    email: 'bob.wilson@example.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'user',
    status: 'disabled'
  }
];

// Generate sample 256-dimensional vectors
const generateVector = () => {
  const vector = [];
  for (let i = 0; i < 256; i++) {
    vector.push(Math.random());
  }
  return vector;
};

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Embedding.deleteMany({});
    await AuthLog.deleteMany({});
    await LivenessLog.deleteMany({});
    await AirflowJob.deleteMany({});

    // Create admin user
    console.log('👤 Creating admin user...');
    const adminUser = new User({
      name: 'Admin User',
      email: process.env.ADMIN_EMAIL || 'admin@vocalock.com',
      passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10),
      role: 'admin',
      status: 'active'
    });
    await adminUser.save();
    console.log(`✅ Admin user created: ${adminUser.email}`);

    // Create sample users
    console.log('👥 Creating sample users...');
    const createdUsers = await User.insertMany(sampleUsers);
    console.log(`✅ Created ${createdUsers.length} sample users`);

    // Create sample embeddings
    console.log('🎵 Creating sample embeddings...');
    const sampleEmbeddings = [];
    for (const user of createdUsers) {
      // Create 1-3 embeddings per user
      const numEmbeddings = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < numEmbeddings; i++) {
        sampleEmbeddings.push({
          userId: user._id,
          vector: generateVector()
        });
      }
    }
    const createdEmbeddings = await Embedding.insertMany(sampleEmbeddings);
    console.log(`✅ Created ${createdEmbeddings.length} sample embeddings`);

    // Create sample auth logs
    console.log('📝 Creating sample auth logs...');
    const sampleAuthLogs = [];
    for (let i = 0; i < 10; i++) {
      const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      const randomEmbedding = createdEmbeddings[Math.floor(Math.random() * createdEmbeddings.length)];
      
      sampleAuthLogs.push({
        userId: randomUser._id,
        embeddingMatchedWith: randomEmbedding._id,
        cosineSimilarity: Math.random(),
        result: Math.random() > 0.3 ? 'success' : 'fail',
        loginTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) // Random time in last 7 days
      });
    }
    const createdAuthLogs = await AuthLog.insertMany(sampleAuthLogs);
    console.log(`✅ Created ${createdAuthLogs.length} sample auth logs`);

    // Create sample liveness logs
    console.log('🔍 Creating sample liveness logs...');
    const sampleLivenessLogs = [];
    const phrases = ['Hello World', 'VocaLock Security', 'Voice Authentication', 'Biometric Verification'];
    
    for (let i = 0; i < 8; i++) {
      const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      const displayedPhrase = phrases[Math.floor(Math.random() * phrases.length)];
      
      sampleLivenessLogs.push({
        userId: randomUser._id,
        displayedPhrase: displayedPhrase,
        spokenPhrase: Math.random() > 0.2 ? displayedPhrase : 'Different phrase',
        similarityScore: Math.random(),
        result: Math.random() > 0.25 ? 'pass' : 'fail',
        attemptAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      });
    }
    const createdLivenessLogs = await LivenessLog.insertMany(sampleLivenessLogs);
    console.log(`✅ Created ${createdLivenessLogs.length} sample liveness logs`);

    // Create sample Airflow jobs
    console.log('⚙️  Creating sample Airflow jobs...');
    const sampleAirflowJobs = [];
    const jobNames = ['Data Processing', 'Model Training', 'Embedding Generation', 'System Cleanup'];
    
    for (let i = 0; i < 6; i++) {
      const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      const jobName = jobNames[Math.floor(Math.random() * jobNames.length)];
      const statuses = ['queued', 'running', 'completed'];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      const job = {
        userId: randomUser._id,
        jobName: jobName,
        status: status,
        triggeredAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      };
      
      if (status === 'completed') {
        job.completedAt = new Date(job.triggeredAt.getTime() + Math.random() * 60 * 60 * 1000); // 0-1 hour later
      }
      
      sampleAirflowJobs.push(job);
    }
    const createdAirflowJobs = await AirflowJob.insertMany(sampleAirflowJobs);
    console.log(`✅ Created ${createdAirflowJobs.length} sample Airflow jobs`);

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Sample data summary:');
    console.log(`- Admin users: 1`);
    console.log(`- Regular users: ${createdUsers.length}`);
    console.log(`- Embeddings: ${createdEmbeddings.length}`);
    console.log(`- Auth logs: ${createdAuthLogs.length}`);
    console.log(`- Liveness logs: ${createdLivenessLogs.length}`);
    console.log(`- Airflow jobs: ${createdAirflowJobs.length}`);

    console.log('\n🔑 Admin credentials:');
    console.log(`Email: ${process.env.ADMIN_EMAIL || 'admin@vocalock.com'}`);
    console.log(`Password: ${process.env.ADMIN_PASSWORD || 'admin123'}`);

  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

seedDatabase();
