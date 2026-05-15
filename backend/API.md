# Student Mentorship System API Documentation

## Base URL
```
http://localhost:5000/api
```

## Student Endpoints

### Get Student Marks
Retrieves all marks for a specific student.

**Endpoint:** `GET /student/:id/marks`

**Response:**
```json
[
  {
    "subject": "Data Structures",
    "score": 85.5,
    "ia_number": 1
  }
]
```

### Get Student Meetings
Retrieves all mentoring meetings for a specific student.

**Endpoint:** `GET /student/:id/meetings`

**Response:**
```json
[
  {
    "id": 1,
    "note": "Discussed career goals...",
    "date": "2024-01-15",
    "mentorName": "Prof. Anita Sharma"
  }
]
```

---

## Mentor Endpoints

### Get Mentor's Students
Lists all students assigned to the mentor.

**Endpoint:** `GET /mentor/students`

**Response:**
```json
[
  {
    "id": 1,
    "reg_no": "CS2024001",
    "name": "Rahul Mehta",
    "section": "A",
    "batch": "2024"
  }
]
```

### Get Mentor's Meetings
Lists all meetings conducted by the mentor.

**Endpoint:** `GET /mentor/meetings`

**Response:**
```json
[
  {
    "id": 1,
    "note": "Discussed career goals...",
    "date": "2024-01-15",
    "studentId": 1,
    "reg_no": "CS2024001",
    "studentName": "Rahul Mehta"
  }
]
```

### Add Student Marks
Adds marks for a student.

**Endpoint:** `POST /mentor/marks`

**Request Body:**
```json
{
  "studentId": 1,
  "subject": "Data Structures",
  "score": 85.5
}
```

**Response:**
```json
{
  "id": 10,
  "student_id": 1,
  "subject": "Data Structures",
  "score": 85.5
}
```

### Schedule Meeting
Creates a new mentoring meeting.

**Endpoint:** `POST /mentor/meetings`

**Request Body:**
```json
{
  "studentId": 1,
  "note": "Discussed academic progress...",
  "date": "2024-02-15"
}
```

**Response:**
```json
{
  "id": 10,
  "mentorId": 1,
  "studentId": 1,
  "note": "Discussed academic progress...",
  "date": "2024-02-15"
}
```

---

## Tutor Endpoints

### Get All Mentors
Lists all mentors in the system.

**Endpoint:** `GET /tutor/mentors`

**Response:**
```json
[
  {
    "id": 1,
    "name": "Prof. Anita Sharma",
    "email": "mentor1@example.com",
    "department": "Computer Science"
  }
]
```

### Get All Students
Lists all students in the system.

**Endpoint:** `GET /tutor/students`

**Response:**
```json
[
  {
    "id": 1,
    "reg_no": "CS2024001",
    "name": "Rahul Mehta",
    "email": "student1@example.com",
    "section": "A",
    "batch": "2024",
    "mentor_id": 1,
    "mentorName": "Prof. Anita Sharma"
  }
]
```

### Assign Student to Mentor
Assigns a student to a specific mentor.

**Endpoint:** `POST /tutor/assign`

**Request Body:**
```json
{
  "studentId": 5,
  "mentorId": 2
}
```

**Response:**
```json
{
  "message": "Student assigned to mentor successfully",
  "studentId": 5,
  "mentorId": 2
}
```

### Get System Analytics
Retrieves system-wide analytics.

**Endpoint:** `GET /tutor/analytics`

**Response:**
```json
{
  "totalStudents": 5,
  "totalMentors": 2,
  "totalMeetings": 5,
  "unassignedStudents": 1,
  "mentorLoad": [
    {
      "id": 1,
      "name": "Prof. Anita Sharma",
      "studentCount": 2
    }
  ]
}
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (missing required fields)
- `404` - Not Found
- `500` - Internal Server Error
