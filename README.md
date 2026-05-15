# Student Mentorship System

A comprehensive web-based mentorship management system built with **React** (frontend) and **Node.js/Express** (backend) with **MySQL** database. This system enables efficient management of student-mentor relationships in educational institutions.

## 🎯 Features

### For Students
- View personal academic marks and performance
- Track mentoring meeting history
- View assigned mentor details
- Access performance analytics

### For Mentors
- Manage assigned students
- Record and update student marks
- Schedule and document mentoring meetings
- View student progress analytics

### For Tutors (Administrators)
- Oversee all students and mentors
- Assign students to mentors
- View system-wide analytics
- Monitor mentor workload distribution

## 🛠️ Technology Stack

- **Frontend**: React 19, React Router, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MySQL (via XAMPP)
- **Styling**: CSS

## 📋 Prerequisites

Before running this project, ensure you have:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **XAMPP** (for MySQL/MariaDB) - Already installed ✅
- **npm** (comes with Node.js)

## 🚀 Installation & Setup

### Step 1: Install Dependencies

```bash
# Install frontend dependencies
cd d:\sms\student-mentorship-frontend
npm install

# Install backend dependencies
cd backend
npm install
```

### Step 2: Start XAMPP MySQL

1. Open **XAMPP Control Panel**
2. Click **Start** next to **MySQL** (should show green "Running" status)
3. (Optional) Start **Apache** if you want to use phpMyAdmin

### Step 3: Setup Database

Run the database setup script to create tables and insert sample data:

```bash
# From the backend directory
cd d:\sms\student-mentorship-frontend\backend
node setup.js
```

You should see:
```
✅ Connected to MySQL
✅ Database and tables created successfully
✅ Seed data inserted successfully
🎉 Database setup completed successfully!
```

### Step 4: Start the Application

Open **two separate terminals**:

**Terminal 1 - Backend Server:**
```bash
cd d:\sms\student-mentorship-frontend\backend
npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:5000
📊 API endpoints available at http://localhost:5000/api
✅ Database connected successfully
```

**Terminal 2 - Frontend:**
```bash
cd d:\sms\student-mentorship-frontend
npm start
```

The React app will automatically open in your browser at `http://localhost:3000`

## 🔐 Test Credentials

Use these credentials to test different user roles:

| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Tutor   | tutor1@example.com      | password123 |
| Mentor  | mentor1@example.com     | password123 |
| Student | student1@example.com    | password123 |

## 📁 Project Structure

```
student-mentorship-frontend/
├── backend/
│   ├── src/
│   │   ├── db.js              # Database connection
│   │   ├── studentRoutes.js   # Student API routes
│   │   ├── mentorRoutes.js    # Mentor API routes
│   │   └── tutorRoutes.js     # Tutor API routes
│   ├── index.js               # Main server file
│   ├── schema.sql             # Database schema
│   ├── seed.sql               # Sample data
│   ├── setup.js               # Database setup script
│   ├── API.md                 # API documentation
│   ├── .env                   # Environment variables
│   └── package.json
│
├── src/
│   ├── components/            # Reusable UI components
│   ├── pages/                 # Page components
│   │   ├── StudentDashboard.js
│   │   ├── MentorDashboard.js
│   │   ├── TutorDashboard.js
│   │   └── ...
│   ├── services/
│   │   └── api.js            # API service layer
│   ├── App.js                # Main app with routes
│   └── index.js
│
└── package.json
```

## 🗄️ Database Schema

The system uses 6 main tables:

1. **users** - Base user information (email, password, name, role)
2. **students** - Student-specific data (reg_no, section, batch, mentor)
3. **mentors** - Mentor-specific data (department)
4. **tutors** - Tutor/admin data (department)
5. **marks** - Academic marks (subject, score, IA number)
6. **meetings** - Mentoring meeting records (notes, dates)

View complete schema in: `backend/schema.sql`

## 🧪 Verification

### Check Database
1. Open phpMyAdmin: `http://localhost/phpmyadmin`
2. Select `mentoring_app` database
3. Verify all 6 tables exist with sample data

### Test API Endpoints
Open browser and test:
- `http://localhost:5000/` - API health check
- `http://localhost:5000/api/student/1/marks` - Get student marks
- `http://localhost:5000/api/mentor/students` - Get mentor's students

See complete API documentation: `backend/API.md`

## 🎓 Usage Guide

### As a Student
1. Login with student credentials
2. Navigate to Dashboard to see overview
3. View Marks to see academic performance
4. Check Meetings to see mentor meeting history

### As a Mentor
1. Login with mentor credentials
2. View assigned students list
3. Add marks for students
4. Schedule and record mentoring meetings
5. View analytics dashboard

### As a Tutor
1. Login with tutor credentials
2. View all students and mentors
3. Assign unassigned students to mentors
4. Monitor system-wide analytics
5. Check mentor workload distribution

## 🔧 Troubleshooting

### Database Connection Issues
- Ensure XAMPP MySQL is running (green status)
- Check `.env` file has correct credentials
- Default: `DB_HOST=localhost`, `DB_USER=root`, `DB_PASSWORD=` (empty)

### Port Already in Use
- Backend (5000): Change `PORT` in `backend/.env`
- Frontend (3000): Will prompt to use different port automatically

### Frontend Can't Connect to Backend
- Ensure backend server is running on port 5000
- Check `src/services/api.js` has correct `API_BASE_URL`
- Verify CORS is enabled in `backend/index.js`

### Database Reset
To reset the database with fresh data:
```bash
cd backend
node setup.js
```
This will recreate all tables and restore sample data.

## 📚 API Documentation

Complete API documentation is available in `backend/API.md`

Quick reference:
- Student endpoints: `/api/student/*`
- Mentor endpoints: `/api/mentor/*`
- Tutor endpoints: `/api/tutor/*`

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd d:\sms\student-mentorship-frontend
npm run build

# The build folder contains production-ready files
```

### Environment Variables
For production, update `backend/.env`:
```
PORT=5000
DB_HOST=your-production-db-host
DB_USER=your-db-user
DB_PASSWORD=your-secure-password
DB_NAME=mentoring_app
NODE_ENV=production
```

## 👥 Contributors

Final Year Project - [Your Name/Team Name]

## 📄 License

This project is created for academic purposes.

---

**Need Help?** Check the troubleshooting section or review `backend/API.md` for detailed API documentation.
