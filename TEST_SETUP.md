# AlgoHaven Testing Guide

## 🚀 Quick Setup

### 1. Environment Setup
```bash
# Backend setup
cd backend
copy .env.example .env
# Edit .env file with your MongoDB URI (already updated)
npm install
npm run dev

# Frontend setup (new terminal)
cd frontend
copy .env.example .env
npm install
npm start
```

### 2. MongoDB Connection
✅ **MongoDB URI Updated**: `mongodb+srv://hasanrazique_db_user:pxHWdgi6oiHv6Rvv@cluster0algohaven.mtbcsou.mongodb.net/algohaven?retryWrites=true&w=majority&appName=Cluster0AlgoHaven`

### 3. Seed Sample Data
```bash
cd backend
node scripts/seedData.js
```

## 🧪 Testing Checklist

### ✅ Authentication System
- [ ] **Register**: POST `/api/auth/register`
- [ ] **Login**: POST `/api/auth/login`  
- [ ] **JWT Token**: Verify token in localStorage
- [ ] **Protected Routes**: Dashboard access

### ✅ Profile Management
- [ ] **View Profile**: GET `/api/users/profile`
- [ ] **Update Profile**: PUT `/api/users/profile`
- [ ] **Upload Avatar**: POST `/api/users/upload-avatar` (NEW!)
- [ ] **Avatar Display**: Check image serving at `/uploads/avatars/`

### ✅ Practice & Code Editor
- [ ] **Problem List**: GET `/api/problems`
- [ ] **Problem Detail**: GET `/api/problems/:slug`
- [ ] **Monaco Editor**: Code editing interface
- [ ] **Language Selection**: C, C++, Java, JavaScript, Python
- [ ] **Code Submission**: POST `/api/submissions`
- [ ] **Judge0 Integration**: Code execution (requires API key)

### ✅ Dashboard & Analytics
- [ ] **Dashboard Data**: GET `/api/users/dashboard`
- [ ] **Progress Charts**: Recharts/Chart.js visualization
- [ ] **Statistics**: Solved problems, accuracy, streaks
- [ ] **Recent Activity**: Latest submissions

### ✅ Learning Section
- [ ] **DSA Topics**: Arrays, Trees, Graphs, etc.
- [ ] **Interactive Tutorials**: Step-by-step explanations
- [ ] **Code Examples**: Multiple language support
- [ ] **Visual Explanations**: Algorithm animations

## 📱 Frontend Components Test

### Pages to Test:
1. **Home** (`/`) - Landing page with features
2. **Register** (`/register`) - User registration
3. **Login** (`/login`) - User authentication  
4. **Dashboard** (`/dashboard`) - User overview
5. **Problems** (`/problems`) - Problem listing with filters
6. **Problem Detail** (`/problems/:slug`) - Individual problem
7. **Profile** (`/profile`) - User profile with photo upload
8. **Learn** (`/learn`) - DSA tutorials
9. **Leaderboard** (`/leaderboard`) - User rankings

### UI Features to Test:
- [ ] **Dark/Light Mode**: Theme switching
- [ ] **Responsive Design**: Mobile/tablet/desktop
- [ ] **Navigation**: Navbar with user menu
- [ ] **Loading States**: Spinners and skeletons
- [ ] **Error Handling**: User-friendly error messages
- [ ] **Form Validation**: Real-time validation feedback

## 🔧 API Endpoints

### Authentication
```
POST /api/auth/register - Register new user
POST /api/auth/login - Login user
GET /api/auth/me - Get current user
```

### Users
```
GET /api/users/profile - Get user profile
PUT /api/users/profile - Update profile
POST /api/users/upload-avatar - Upload profile photo (NEW!)
GET /api/users/dashboard - Dashboard data
GET /api/users/leaderboard - User rankings
```

### Problems
```
GET /api/problems - List problems (with filters)
GET /api/problems/:slug - Get problem details
POST /api/problems - Create problem (admin)
```

### Submissions
```
POST /api/submissions - Submit code
GET /api/submissions - User submissions
GET /api/submissions/:id - Submission details
```

## 🎯 Demo Credentials

After running seed script:
- **Email**: demo@algohaven.com
- **Password**: demo123

## 🚨 Common Issues & Solutions

### Backend Issues:
1. **MongoDB Connection**: Check URI in .env
2. **Port Conflicts**: Change PORT in .env (default: 5000)
3. **CORS Errors**: Verify CLIENT_URL in .env
4. **File Uploads**: Check uploads/avatars directory permissions

### Frontend Issues:
1. **API Connection**: Check REACT_APP_API_URL in .env
2. **Build Errors**: Ensure all .jsx extensions are correct
3. **Monaco Editor**: Check if @monaco-editor/react is installed
4. **Chart Issues**: Verify recharts installation

### Judge0 Integration:
1. **API Key**: Get from RapidAPI Judge0
2. **Rate Limits**: Check API usage limits
3. **Language Support**: Verify language IDs

## 🎨 Features Implemented

### ✅ Core Features:
- **MERN Stack**: MongoDB, Express, React, Node.js
- **Authentication**: JWT-based with bcrypt hashing
- **File Upload**: Multer for profile photos
- **Code Editor**: Monaco Editor integration
- **Database**: Comprehensive schemas for users, problems, submissions
- **UI/UX**: Tailwind CSS with dark/light mode
- **Charts**: Progress visualization with Recharts

### 🚧 Advanced Features (Optional):
- **Judge0 API**: Code execution (requires API key setup)
- **Algorithm Visualizations**: D3.js integration
- **Email Notifications**: User engagement
- **Advanced Analytics**: Detailed performance metrics
- **Social Features**: Comments, discussions
- **Mobile App**: React Native version

## 🚀 Deployment Ready

The application is production-ready with:
- Environment configuration
- Security middleware (helmet, rate limiting)
- Error handling
- Input validation
- File upload security
- Database optimization
- Static file serving

Start testing and let me know if you encounter any issues! 🎉
