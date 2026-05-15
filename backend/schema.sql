-- Student Mentorship Management System — Complete Schema
-- Database: mentoring_app
-- Includes normalized tables with proper indexes, constraints, and relationships

DROP DATABASE IF EXISTS mentoring_app;
CREATE DATABASE mentoring_app;
USE mentoring_app;

-- ============================================================
-- USERS TABLE — Base table for all user types
-- ============================================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role ENUM('student', 'mentor', 'tutor') NOT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_active (is_active)
);

-- ============================================================
-- MENTORS TABLE — Extended mentor profile
-- ============================================================
CREATE TABLE mentors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100) DEFAULT 'Mentor',
  cabin VARCHAR(50) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_mentors_user (user_id)
);

-- ============================================================
-- TUTORS TABLE — Tutor administrator profile
-- ============================================================
CREATE TABLE tutors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_tutors_user (user_id)
);

-- ============================================================
-- STUDENTS TABLE — Student profile with mentor assignment
-- ============================================================
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  reg_no VARCHAR(50) UNIQUE NOT NULL,
  section VARCHAR(10),
  batch VARCHAR(10),
  semester INT DEFAULT 1,
  mentor_id INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (mentor_id) REFERENCES mentors(id) ON DELETE SET NULL,
  INDEX idx_students_user (user_id),
  INDEX idx_students_mentor (mentor_id),
  INDEX idx_students_reg (reg_no),
  INDEX idx_students_batch (batch),
  INDEX idx_students_semester (semester)
);

-- ============================================================
-- SUBJECTS TABLE — Predefined subjects per semester
-- ============================================================
CREATE TABLE subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL,
  semester INT NOT NULL,
  department VARCHAR(100) DEFAULT 'Computer Science',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_subjects_semester (semester),
  UNIQUE KEY unique_subject (code, semester)
);

-- ============================================================
-- MARKS TABLE — Academic marks per subject per IA
-- ============================================================
CREATE TABLE marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject VARCHAR(100) NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  semester_mark DECIMAL(5,2) DEFAULT NULL,
  ia_number INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  INDEX idx_marks_student (student_id),
  INDEX idx_marks_subject (subject)
);

-- ============================================================
-- MEETINGS TABLE — Meeting requests with approval workflow
-- ============================================================
CREATE TABLE meetings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mentor_id INT NOT NULL,
  student_id INT NOT NULL,
  title VARCHAR(255) DEFAULT NULL,
  note TEXT,
  date DATE NOT NULL,
  status ENUM('requested', 'approved', 'rejected', 'completed') DEFAULT 'approved',
  requested_by ENUM('student', 'mentor') DEFAULT 'mentor',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (mentor_id) REFERENCES mentors(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  INDEX idx_meetings_mentor (mentor_id),
  INDEX idx_meetings_student (student_id),
  INDEX idx_meetings_status (status),
  INDEX idx_meetings_date (date)
);

-- ============================================================
-- PROGRESS UPDATES TABLE — Academic & personal development tracking
-- ============================================================
CREATE TABLE progress_updates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  mentor_id INT NOT NULL,
  academic_status VARCHAR(500) DEFAULT NULL,
  personal_development VARCHAR(500) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (mentor_id) REFERENCES mentors(id) ON DELETE CASCADE,
  INDEX idx_progress_student (student_id),
  INDEX idx_progress_mentor (mentor_id)
);

-- ============================================================
-- FEEDBACK TABLE — Bidirectional feedback between users
-- ============================================================
CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  from_user_id INT NOT NULL,
  to_user_id INT NOT NULL,
  meeting_id INT DEFAULT NULL,
  content TEXT NOT NULL,
  rating INT DEFAULT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE SET NULL,
  INDEX idx_feedback_from (from_user_id),
  INDEX idx_feedback_to (to_user_id)
);

-- ============================================================
-- NOTIFICATIONS TABLE — System notifications for users
-- ============================================================
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  reference_id INT DEFAULT NULL,
  reference_type VARCHAR(50) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user (user_id),
  INDEX idx_notifications_read (is_read),
  INDEX idx_notifications_type (type)
);

-- ============================================================
-- ATTENDANCE TABLE — Monthly attendance per student per subject
-- ============================================================
CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject VARCHAR(100) NOT NULL,
  month INT NOT NULL,
  year INT NOT NULL,
  total_classes INT NOT NULL DEFAULT 0,
  classes_attended INT NOT NULL DEFAULT 0,
  note TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  UNIQUE KEY unique_attendance (student_id, subject, month, year),
  INDEX idx_attendance_student (student_id)
);
