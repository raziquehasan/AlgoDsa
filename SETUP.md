# AlgoHaven Setup Guide

## File Extension Fix

You're correct! React components should use `.jsx` extension. Here's what needs to be done:

### 1. Rename Page Files (Manual Step Required)

Please rename the following files from `.js` to `.jsx`:

```
frontend/src/pages/
├── Problems.js → Problems.jsx
├── ProblemDetail.js → ProblemDetail.jsx  
├── Learn.js → Learn.jsx
├── Leaderboard.js → Leaderboard.jsx
├── Profile.js → Profile.jsx
├── NotFound.js → NotFound.jsx
└── auth/
    ├── Login.js → Login.jsx
    └── Register.js → Register.jsx
```

### 2. Rename Component Files

```
frontend/src/components/
├── layout/
│   ├── Navbar.js → Navbar.jsx
│   └── Footer.js → Footer.jsx
├── ui/
│   ├── Button.js → Button.jsx
│   ├── LoadingSpinner.js → LoadingSpinner.jsx
│   ├── Card.js → Card.jsx
│   └── Badge.js → Badge.jsx
└── charts/
    └── ProgressChart.js → ProgressChart.jsx
```

### 3. Update Context Files

```
frontend/src/contexts/
├── AuthContext.js → AuthContext.jsx
└── ThemeContext.js → ThemeContext.jsx
```

### 4. Update App.js

The App.js file has already been updated to import `.jsx` files. After renaming all files, also rename:
```
App.js → App.jsx
```

And update `index.js` to import from `App.jsx`.

## Quick Setup Commands

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and other settings
npm run dev
```

### Frontend Setup  
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your API URL
npm start
```

### Database Seeding
```bash
cd backend
node scripts/seedData.js
```

This will create sample users and problems. Demo credentials:
- Email: demo@algohaven.com
- Password: demo123

## Project Structure (After Renaming)

```
algohaven/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Problem.js
│   │   └── Submission.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── problems.js
│   │   ├── submissions.js
│   │   └── progress.js
│   ├── middleware/
│   │   └── auth.js
│   ├── scripts/
│   │   └── seedData.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── Navbar.jsx
    │   │   │   └── Footer.jsx
    │   │   ├── ui/
    │   │   │   ├── Button.jsx
    │   │   │   ├── LoadingSpinner.jsx
    │   │   │   ├── Card.jsx
    │   │   │   └── Badge.jsx
    │   │   └── charts/
    │   │       └── ProgressChart.jsx
    │   ├── contexts/
    │   │   ├── AuthContext.jsx
    │   │   └── ThemeContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Problems.jsx
    │   │   ├── ProblemDetail.jsx
    │   │   ├── Learn.jsx
    │   │   ├── Leaderboard.jsx
    │   │   ├── Profile.jsx
    │   │   ├── NotFound.jsx
    │   │   └── auth/
    │   │       ├── Login.jsx
    │   │       └── Register.jsx
    │   ├── lib/
    │   │   └── utils.js
    │   ├── App.jsx
    │   ├── index.js
    │   └── index.css
    ├── public/
    │   ├── index.html
    │   └── manifest.json
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

## Features Implemented

✅ **Core Features:**
- User authentication with JWT
- Problem browsing and filtering  
- Code editor with Monaco Editor
- Multiple programming languages support
- User dashboard with progress tracking
- Responsive design with dark/light mode
- Leaderboard system
- User profiles with statistics

✅ **Technical Features:**
- MERN stack architecture
- MongoDB with Mongoose ODM
- Express.js REST API
- React with modern hooks
- Tailwind CSS for styling
- JWT authentication
- Password hashing with bcrypt
- Input validation
- Error handling

🚧 **Still To Implement:**
- Judge0 API integration for code execution
- Algorithm visualizations with D3.js
- Advanced gamification features
- Email notifications
- Deployment configuration

## Next Steps

1. Rename all `.js` files to `.jsx` as mentioned above
2. Set up MongoDB Atlas database
3. Configure environment variables
4. Run the seed script to populate sample data
5. Start both backend and frontend servers
6. Test the application with demo credentials

The application is now ready for development and testing!
