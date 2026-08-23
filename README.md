# Course Enrolment System API

A Spring Boot RESTful API service for managing university course enrolments, student class schedules, and course capacities. Secured with JWT authentication and backed by MongoDB.

---

## 🛠️ Tech Stack

* **Framework:** Java 17 / Spring Boot
* **Security:** Spring Security + JWT (JSON Web Tokens)
* **Database:** MongoDB
* **API Testing:** Postman / Newman

---

## 🚀 Getting Started

### Prerequisites

* **Java Development Kit (JDK 17+)** installed
* **Maven** installed (or use `./mvnw` wrapper)
* **MongoDB** instance running locally (`mongodb://localhost:27017/course_db`) or via Docker

---

### Local Setup & Running

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/sabell77/Course-Enrolment-System](https://github.com/sabell77/Course-Enrolment-System)
   cd Course-Enrolment-System


## 📑 API Endpoints Reference

All secured endpoints require an `Authorization: Bearer <JWT_TOKEN>` header.

### 1. Authentication & User Management
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/login` | ❌ | Authenticate user credentials and return JWT bearer token |

#### **Sample Request (`POST /api/auth/login`)**
```json
{
  "username": "emily@student.com",
  "password": "password123"
}
```

### 2. Course Management
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/courses` | 🔒 | Retrieve all available courses with capacities and metadata |
| `GET` | `/api/enrolments/drop` | 🔒 | Drop an active course for the authenticated student |

### 3. Enrolment Operations
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/enrolments/enrol` | 🔒 | Enrol authenticated student into a course |
| `POST` | `/api/enrolments/drop` | 🔒 | Drop an active course for the authenticated student |
| `GET` | `/api/enrolments/my-courses` | 🔒 | Retrieve list of all enrolled courses for authenticated student |
| `GET` | `/api/enrolments/timetable` | 🔒 | Retrieve dynamic class schedule and timetable for student |

#### **Sample Request (`POST /api/enrolments/enrol`)**
```json
{
  "courseId": "6a8a58ca4745012502ae6ee7",
  "studentName": "Emily Wong"
}
```

#### **Sample Request (`POST /api/enrolments/drop`)**
```json
{
  "courseId": "6a8a58ca4745012502ae6ee7"
}
```