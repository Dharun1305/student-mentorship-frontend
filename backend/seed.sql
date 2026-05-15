USE mentoring_app;

-- ============================================================
-- SEED DATA — Sample data for all tables
-- All passwords are bcrypt hash of 'password123'
-- Hash: $2b$10$YHRcfHGLq6CRrJ4GhFa9VuR7YIYW.GKlFBKNp.tW8NocEp1k9BNPK
-- ============================================================

-- Insert users (password: password123)
INSERT INTO users (email, password, name, role, phone, is_active) VALUES
('tutor1@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Dr. Rajesh Kumar', 'tutor', '9876543210', TRUE),
('mentor1@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Prof. Anita Sharma', 'mentor', '9876543211', TRUE),
('mentor2@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Prof. Vikram Singh', 'mentor', '9876543212', TRUE),
('mentor3@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Prof. Meera Patel', 'mentor', '9876543213', TRUE),
('student1@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Rahul Mehta', 'student', '9876543214', TRUE),
('student2@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Priya Patel', 'student', '9876543215', TRUE),
('student3@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Amit Kumar', 'student', '9876543216', TRUE),
('student4@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Sneha Reddy', 'student', '9876543217', TRUE),
('student5@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Arjun Nair', 'student', '9876543218', TRUE),
('student6@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Kavya Shah', 'student', '9876543219', TRUE),
('student7@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Rohan Desai', 'student', '9876543220', TRUE),
('student8@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Ananya Singh', 'student', '9876543221', TRUE),
('student9@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Karthik Iyer', 'student', '9876543222', TRUE),
('student10@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Divya Menon', 'student', '9876543223', TRUE),
('student11@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Aditya Verma', 'student', '9876543224', TRUE),
('student12@example.com', '$2b$10$AERXS22biM4L9bgpaUs3YOgYXf5pJkrNPZOV7QBB8gb9TE0i0RyvW', 'Lakshmi Naidu', 'student', '9876543225', TRUE);

-- Insert tutors
INSERT INTO tutors (user_id, department) VALUES
(1, 'Computer Science');

-- Insert mentors
INSERT INTO mentors (user_id, department, designation, cabin) VALUES
(2, 'Computer Science', 'Associate Professor', 'CS-201'),
(3, 'Computer Science', 'Assistant Professor', 'CS-204'),
(4, 'Computer Science', 'Professor', 'CS-301');

-- Insert students (distributed across 3 mentors, one unassigned)
INSERT INTO students (user_id, reg_no, section, batch, semester, mentor_id) VALUES
(5,  'CS2024001', 'A', '2024', 3, 1),
(6,  'CS2024002', 'A', '2024', 3, 1),
(7,  'CS2024003', 'B', '2024', 3, 2),
(8,  'CS2024004', 'B', '2024', 3, 2),
(9,  'CS2024005', 'A', '2024', 3, 3),
(10, 'CS2024006', 'A', '2024', 3, 1),
(11, 'CS2024007', 'B', '2024', 4, 2),
(12, 'CS2024008', 'C', '2024', 4, 3),
(13, 'CS2024009', 'C', '2024', 5, 3),
(14, 'CS2024010', 'A', '2024', 3, 1),
(15, 'CS2024011', 'B', '2024', 4, 2),
(16, 'CS2024012', 'C', '2024', 5, NULL);

-- Insert predefined subjects per semester
INSERT INTO subjects (name, code, semester, department) VALUES
-- Semester 1
('Engineering Mathematics I', 'MAT101', 1, 'Computer Science'),
('Engineering Physics', 'PHY101', 1, 'Computer Science'),
('Basic Electronics', 'ECE101', 1, 'Computer Science'),
('Programming in C', 'CSE101', 1, 'Computer Science'),
('English Communication', 'ENG101', 1, 'Computer Science'),
-- Semester 2
('Engineering Mathematics II', 'MAT201', 2, 'Computer Science'),
('Engineering Chemistry', 'CHE201', 2, 'Computer Science'),
('Data Structures with C', 'CSE201', 2, 'Computer Science'),
('Digital Electronics', 'ECE201', 2, 'Computer Science'),
('Environmental Science', 'EVS201', 2, 'Computer Science'),
-- Semester 3
('Data Structures', 'CSE301', 3, 'Computer Science'),
('Database Systems', 'CSE302', 3, 'Computer Science'),
('Web Development', 'CSE303', 3, 'Computer Science'),
('Operating Systems', 'CSE304', 3, 'Computer Science'),
('Discrete Mathematics', 'MAT301', 3, 'Computer Science'),
-- Semester 4
('Computer Networks', 'CSE401', 4, 'Computer Science'),
('Software Engineering', 'CSE402', 4, 'Computer Science'),
('Theory of Computation', 'CSE403', 4, 'Computer Science'),
('Microprocessors', 'CSE404', 4, 'Computer Science'),
('Probability & Statistics', 'MAT401', 4, 'Computer Science'),
-- Semester 5
('Machine Learning', 'CSE501', 5, 'Computer Science'),
('Compiler Design', 'CSE502', 5, 'Computer Science'),
('Cryptography', 'CSE503', 5, 'Computer Science'),
('Cloud Computing', 'CSE504', 5, 'Computer Science'),
('Data Mining', 'CSE505', 5, 'Computer Science'),
-- Semester 6
('Artificial Intelligence', 'CSE601', 6, 'Computer Science'),
('Big Data Analytics', 'CSE602', 6, 'Computer Science'),
('Distributed Systems', 'CSE603', 6, 'Computer Science'),
('Mobile App Development', 'CSE604', 6, 'Computer Science'),
('Internet of Things', 'CSE605', 6, 'Computer Science');

-- Insert marks data
INSERT INTO marks (student_id, subject, score, ia_number) VALUES
(1, 'Data Structures', 85.5, 1), (1, 'Database Systems', 78.0, 1),
(1, 'Web Development', 92.0, 1), (1, 'Operating Systems', 88.0, 1),
(1, 'Data Structures', 87.0, 2), (1, 'Database Systems', 82.0, 2), (1, 'Web Development', 95.0, 2),
(2, 'Data Structures', 76.5, 1), (2, 'Database Systems', 68.0, 1),
(2, 'Web Development', 72.0, 1), (2, 'Operating Systems', 70.0, 1), (2, 'Data Structures', 78.0, 2),
(3, 'Data Structures', 91.0, 1), (3, 'Database Systems', 89.0, 1),
(3, 'Web Development', 94.5, 1), (3, 'Operating Systems', 93.0, 1),
(3, 'Data Structures', 92.5, 2), (3, 'Database Systems', 90.0, 2),
(4, 'Database Systems', 79.0, 1), (4, 'Web Development', 87.5, 1),
(4, 'Operating Systems', 82.0, 1), (4, 'Data Structures', 84.0, 2),
(5, 'Data Structures', 45.0, 1), (5, 'Database Systems', 52.0, 1),
(5, 'Web Development', 48.0, 1), (5, 'Data Structures', 50.0, 2),
(6, 'Data Structures', 88.0, 1), (6, 'Database Systems', 85.0, 1),
(6, 'Web Development', 90.0, 1), (6, 'Operating Systems', 86.5, 1),
(7, 'Data Structures', 72.0, 1), (7, 'Database Systems', 75.0, 1), (7, 'Web Development', 70.0, 1),
(8, 'Data Structures', 80.0, 1), (8, 'Database Systems', 82.5, 1),
(8, 'Web Development', 85.0, 1), (8, 'Operating Systems', 81.0, 1),
(9, 'Data Structures', 93.0, 1), (9, 'Database Systems', 91.5, 1), (9, 'Web Development', 96.0, 1),
(10, 'Data Structures', 48.0, 1), (10, 'Database Systems', 55.0, 1);

-- Insert meetings with various statuses
INSERT INTO meetings (mentor_id, student_id, title, note, date, status, requested_by) VALUES
(1, 1, 'Career Goals Discussion', 'Discussed career goals and internship opportunities. Student interested in web development and AI.', '2024-01-15', 'completed', 'mentor'),
(1, 1, 'IA1 Review', 'Reviewed academic progress for IA1. Excellent performance in Web Development.', '2024-02-01', 'completed', 'mentor'),
(1, 2, 'First Mentoring Session', 'Discussed study habits and time management strategies.', '2024-01-20', 'completed', 'mentor'),
(1, 2, 'IA1 Follow-up', 'Follow-up on IA1 results. Performance satisfactory but can improve.', '2024-02-10', 'completed', 'mentor'),
(1, 6, 'Course Planning', 'Discussed course selection for next semester and elective choices.', '2024-01-25', 'completed', 'mentor'),
(1, 10, 'Performance Discussion', 'Discussion about poor IA1 performance. Created action plan.', '2024-02-05', 'completed', 'mentor'),
(1, 10, 'Weekly Check-in', 'Improvement noted in attendance. Discussed Data Structures doubts.', '2024-02-12', 'approved', 'student'),
(2, 3, 'Research Opportunities', 'Discussed research opportunities and internship at tech companies.', '2024-01-18', 'completed', 'mentor'),
(2, 3, 'Career Guidance', 'Reviewed resume and discussed campus placement preparation.', '2024-02-08', 'completed', 'mentor'),
(2, 4, 'Competition Review', 'Discussed coding competitions. Student won recent college competition.', '2024-02-05', 'completed', 'mentor'),
(2, 7, 'Progress Review', 'Performance is average. More hands-on practice needed.', '2024-01-22', 'completed', 'mentor'),
(2, 11, 'Attendance Discussion', 'Student missing classes. Explained impact on internal marks.', '2024-02-15', 'requested', 'mentor'),
(3, 5, 'Academic Counseling', 'Counseling for poor performance. Created comprehensive study plan.', '2024-01-28', 'completed', 'mentor'),
(3, 5, 'Progress Check', 'Some improvement but needs more consistent effort.', '2024-02-11', 'completed', 'mentor'),
(3, 8, 'Project Discussion', 'Working on web application project. Provided architecture guidance.', '2024-02-01', 'approved', 'student'),
(3, 9, 'Advanced Topics', 'Discussed competitive programming. Recommended for club leadership.', '2024-01-30', 'completed', 'mentor');

-- Insert progress updates
INSERT INTO progress_updates (student_id, mentor_id, academic_status, personal_development, notes) VALUES
(1, 1, 'Excellent — consistent top performer across all subjects', 'Shows leadership qualities, active in college events', 'Consider recommending for research internship'),
(2, 1, 'Satisfactory — improving but needs focus on Database Systems', 'Good communication skills, participates in group activities', 'Needs to dedicate more time to theory subjects'),
(3, 2, 'Outstanding — highest scorer in the batch', 'Strong problem-solving skills, mentors juniors', 'Ready for advanced courses and competitive programming'),
(5, 3, 'Below Average — struggling with core subjects', 'Facing personal issues affecting studies', 'Weekly check-ins planned, referred to counseling'),
(6, 1, 'Very Good — strong in practical subjects', 'Active in hackathons and coding clubs', 'Encourage to maintain consistency'),
(10, 1, 'Needs Improvement — low scores in IA1', 'Attendance issues being addressed', 'Joined peer study group, showing early signs of improvement');

-- Insert feedback
INSERT INTO feedback (from_user_id, to_user_id, meeting_id, content, rating) VALUES
(5, 2, 1, 'Very helpful session. Got clear direction for internship preparation.', 5),
(6, 2, 3, 'Good advice on study habits. Will try to follow the schedule.', 4),
(7, 3, 8, 'Great discussion about research opportunities. Very motivating.', 5),
(2, 5, 2, 'Student shows good progress. Keep focusing on Database Systems.', NULL),
(3, 7, 8, 'Exceptional student. Has great potential for a career in tech.', NULL);

-- Insert notifications
INSERT INTO notifications (user_id, type, title, message, is_read, reference_id, reference_type) VALUES
(5, 'meeting', 'Meeting Completed', 'Your meeting on career goals has been marked as completed.', TRUE, 1, 'meeting'),
(5, 'progress', 'Progress Updated', 'Your mentor has updated your progress report.', FALSE, 1, 'progress'),
(6, 'meeting', 'Meeting Scheduled', 'A new mentoring session has been scheduled for you.', FALSE, 3, 'meeting'),
(7, 'assignment', 'Mentor Assigned', 'You have been assigned to Prof. Vikram Singh as your mentor.', TRUE, NULL, NULL),
(2, 'meeting', 'Meeting Request', 'Student Divya Menon has requested a meeting.', FALSE, 7, 'meeting'),
(9, 'progress', 'Progress Updated', 'Your mentor has updated your academic progress.', FALSE, 4, 'progress'),
(1, 'system', 'Welcome', 'Welcome to the Student Mentorship Management System.', TRUE, NULL, NULL),
(14, 'meeting', 'Meeting Approved', 'Your meeting request has been approved by your mentor.', FALSE, 7, 'meeting');
