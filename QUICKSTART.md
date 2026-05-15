# 🚀 Quick Start Guide - Student Mentorship System

## ⚡ Get Your Project Running in 5 Steps

### Step 1: Start XAMPP MySQL ⚙️

1. Open **XAMPP Control Panel**
2. Click **Start** button next to **MySQL**
3. Wait for status to show **green "Running"**

![XAMPP Control Panel Example]
**Important**: MySQL MUST be running before proceeding!

---

### Step 2: Setup Database 🗄️

Open a terminal and run:

```bash
cd d:\sms\student-mentorship-frontend\backend
node setup.js
```

**Expected Output:**
```
✅ Connected to MySQL
✅ Database and tables created successfully
✅ Seed data inserted successfully
🎉 Database setup completed successfully!

📊 Test Credentials:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Tutor:   tutor1@example.com   / password123
Mentor:  mentor1@example.com  / password123
Student: student1@example.com / password123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**If you see an error**: Ensure XAMPP MySQL is running!

---

### Step 3: Start Backend Server 🖥️

**Open a NEW terminal** (keep it running):

```bash
cd d:\sms\student-mentorship-frontend\backend
npm run dev
```

**Expected Output:**
```
🚀 Server running on http://localhost:5000
📊 API endpoints available at http://localhost:5000/api
✅ Database connected successfully
```

**Keep this terminal open!**

---

### Step 4: Start Frontend 🎨

**Open ANOTHER terminal** (second one):

```bash
cd d:\sms\student-mentorship-frontend
npm start
```

**Expected**: Browser automatically opens to `http://localhost:3000`

**Keep this terminal open too!**

---

### Step 5: Test the Application ✅

Your application is now running!

**🌐 URLs to Access:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **phpMyAdmin** (optional): http://localhost/phpmyadmin

**🔐 Login Credentials:**
| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Student | student1@example.com   | password123 |
| Mentor  | mentor1@example.com    | password123 |
| Tutor   | tutor1@example.com     | password123 |

---

## 📋 Summary: What's Running?

You should have **3 things open**:

1. ✅ **XAMPP Control Panel** - MySQL running (green)
2. ✅ **Terminal 1** - Backend server (npm run dev)
3. ✅ **Terminal 2** - Frontend app (npm start)

---

## 🔧 Common Issues

### ❌ "Error setting up database"
**Solution**: Start XAMPP MySQL first, then run `node setup.js` again

### ❌ "Port 5000 already in use"
**Solution**: Kill the process or change port in `backend/.env`

### ❌ Frontend shows "API Error"
**Solution**: Ensure backend server is running on terminal 1

### ❌ "Cannot connect to database"
**Solution**: 
1. Check XAMPP MySQL is green/running
2. Verify credentials in `backend/.env`

---

## 🎯 Next Steps

1. **Test all user roles**: Login as Student, Mentor, and Tutor
2. **Explore features**: Add marks, schedule meetings, view analytics
3. **Check database**: Use phpMyAdmin to see data changes
4. **Customize**: Modify pages in `src/pages/` as needed

---

## 📞 Need Help?

- Check full documentation: `README.md`
- View API docs: `backend/API.md`
- Database schema: `backend/schema.sql`

**Happy coding! 🎉**
