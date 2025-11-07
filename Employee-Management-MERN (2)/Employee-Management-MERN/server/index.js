// // import dotenv from 'dotenv'
// // import express from 'express'
// // import cors from 'cors'
// // import connectDB from './db/index.js'

// // import { signup } from './routes/signup.js'
// // import { login } from './routes/login.js'
// // import { checkapproved } from './routes/checkapproved.js'
// // import { checkadmin } from './routes/checkadmin.js'
// // import { passwordreset } from './routes/passwordreset.js'
// // import { getEmployee } from './routes/getEmployee.js';
// // import { updateEmployee } from './routes/updateEmployee.js';

// // import { attendance } from './routes/attendence.js';
// // import { salary } from './routes/salary.js';

// // dotenv.config()

// // connectDB()
// // .then(() => {
// //     app.listen(process.env.PORT || 8000, () => {
// //         console.log(`Server is running at port: ${process.env.PORT}`);
// //     })
// // })
// // .catch((err) => {
// //     console.log(`MongoDB Connection Failed`, err);
// // })


// // const app = express()

// // app.use(cors())
// // app.use(express.json())
// // app.use('/images', express.static('public/images'));




// // // routes
// // app.use('/signup', signup);
// // app.use('/login', login);
// // app.use('/isapproved', checkapproved);
// // app.use('/isadmin', checkadmin);
// // app.use('/passwordreset', passwordreset);
// // app.use('/getemployee', getEmployee);
// // app.use(



// // app.listen
// import dotenv from 'dotenv';
// import express from 'express';
// import cors from 'cors';
// import connectDB from './db/index.js';

// import voiceroutes from './routes/voice.js';

// import { signup } from './routes/signup.js';
// import { login } from './routes/login.js';
// import { checkapproved } from './routes/checkapproved.js';
// import { checkadmin } from './routes/checkadmin.js';
// import { passwordreset } from './routes/passwordreset.js';
// import { getEmployee } from './routes/getEmployee.js';
// import { updateEmployee } from './routes/updateEmployee.js';
// import { attendance } from './routes/attendence.js';
// import { salary } from './routes/salary.js';
// import { employeeStats } from './routes/employeeStats.js';
// import adminRoutes from './admin/index.js';

// // ✅ Load environment variables
// dotenv.config({ path: './.env' });


// // ✅ Initialize Express FIRST
// const app = express();

// app.use(cors());
// app.use(express.json());
// app.use('/images', express.static('public/images'));

// // ✅ Define routes
// app.use('/api', voiceroutes);

// app.use('/signup', signup);
// app.use('/login', login);
// app.use('/isapproved', checkapproved);
// app.use('/isadmin', checkadmin);
// app.use('/passwordreset', passwordreset);
// app.use('/getemployee', getEmployee);
// app.use('/updateemployee', updateEmployee);
// app.use('/attendence', attendance);
// app.use('/salary', salary);
// app.use('/employee-stats', employeeStats);
// app.use('/admin', adminRoutes);

// // Add root route for health check
// app.get('/', (req, res) => {
//   res.json({ message: 'Employee Management MERN Backend is running!', status: 'OK' });
// });

// // ✅ Connect to MongoDB and start server
// connectDB()
//   .then(() => {
//     app.listen(process.env.PORT || 8000, () => {
//       console.log(`✅ Server is running at port: ${process.env.PORT || 8000}`);
//     });
//   })
//   .catch((err) => {
//     console.log(`❌ MongoDB Connection Failed`, err);
//   });






// import dotenv from 'dotenv'
// import express from 'express'
// import cors from 'cors'
// import connectDB from './db/index.js'

// import { signup } from './routes/signup.js'
// import { login } from './routes/login.js'
// import { checkapproved } from './routes/checkapproved.js'
// import { checkadmin } from './routes/checkadmin.js'
// import { passwordreset } from './routes/passwordreset.js'
// import { getEmployee } from './routes/getEmployee.js';
// import { updateEmployee } from './routes/updateEmployee.js';

// import { attendance } from './routes/attendence.js';
// import { salary } from './routes/salary.js';

// dotenv.config()

// connectDB()
// .then(() => {
//     app.listen(process.env.PORT || 8000, () => {
//         console.log(Server is running at port: ${process.env.PORT});
//     })
// })
// .catch((err) => {
//     console.log(MongoDB Connection Failed, err);
// })


// const app = express()

// app.use(cors())
// app.use(express.json())
// app.use('/images', express.static('public/images'));




// // routes
// app.use('/signup', signup);
// app.use('/login', login);
// app.use('/isapproved', checkapproved);
// app.use('/isadmin', checkadmin);
// app.use('/passwordreset', passwordreset);
// app.use('/getemployee', getEmployee);
// app.use('/updateemployee', updateEmployee);
// app.use('/attendence', attendance);
// app.use('/salary', salary);



// app.listen
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import connectDB from './db/index.js';
import { createProxyMiddleware } from 'http-proxy-middleware';

import voiceroutes from './routes/voice.js';
// import authRoutes from './routes/auth.js'; // ✅ Removed - using VocaCursorBackend for auth

import { signup } from './routes/signup.js';
import { login } from './routes/login.js';
import { checkapproved } from './routes/checkapproved.js';
import { checkadmin } from './routes/checkadmin.js';
import { passwordreset } from './routes/passwordreset.js';
import { getEmployee } from './routes/getEmployee.js';
import { updateEmployee } from './routes/updateEmployee.js';
import { attendance } from './routes/attendence.js';
import { salary } from './routes/salary.js';
import { employeeStats } from './routes/employeeStats.js';
import adminRoutes from './admin/index.js';

// ✅ Load environment variables
dotenv.config({ path: './.env' });


// ✅ Initialize Express FIRST
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // ✅ Add URL encoding support

// ✅ Debug middleware - log all requests (BEFORE routes)
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path}`);
  next();
});

app.use('/images', express.static('public/images'));

// ✅ Define routes
app.use('/api', voiceroutes);

// ✅ Proxy auth requests to VocaCursorBackend (central auth service)
const VOCACURSOR_BACKEND_URL = process.env.VOCACURSOR_BACKEND_URL || 'http://localhost:5001';

app.use('/api/auth', createProxyMiddleware({
  target: VOCACURSOR_BACKEND_URL,
  changeOrigin: true,
  timeout: 10000, // 10 second timeout
  proxyTimeout: 10000,
  onProxyReq: (proxyReq, req, res) => {
    console.log(`🔄 Proxying auth request: ${req.method} ${req.path} → ${VOCACURSOR_BACKEND_URL}${req.path}`);
  },
  onProxyRes: (proxyRes, req, res) => {
    console.log(`✅ Proxy response: ${proxyRes.statusCode} for ${req.path}`);
  },
  onError: (err, req, res) => {
    console.error('❌ Proxy error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Authentication service unavailable. Please check VocaCursorBackend is running on port 5001.',
        details: err.message
      });
    }
  }
}));

// ✅ Debug: Log when routes are registered
console.log('✅ Routes registered:');
console.log('  - /api (voice routes)');
console.log('  - /api/auth → Proxied to VocaCursorBackend:', VOCACURSOR_BACKEND_URL);

app.use('/signup', signup);
app.use('/login', login);
app.use('/isapproved', checkapproved);
app.use('/isadmin', checkadmin);
app.use('/passwordreset', passwordreset);
app.use('/getemployee', getEmployee);
app.use('/updateemployee', updateEmployee);
app.use('/attendence', attendance);
app.use('/salary', salary);
app.use('/employee-stats', employeeStats);
app.use('/admin', adminRoutes);

// Add root route for health check
app.get('/', (req, res) => {
  res.json({ message: 'Employee Management MERN Backend is running!', status: 'OK' });
});

// ✅ 404 handler for undefined routes
app.use((req, res) => {
  console.log(`❌ Route not found: ${req.method} ${req.path}`);
  res.status(404).json({ 
    success: false, 
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});

// ✅ Connect to MongoDB and start server
connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`✅ Server is running at port: ${process.env.PORT || 8000}`);
    });
  })
  .catch((err) => {
    console.log(`❌ MongoDB Connection Failed`, err);
  });