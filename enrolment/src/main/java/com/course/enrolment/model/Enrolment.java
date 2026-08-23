package com.course.enrolment.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "enrolments") // or your collection name
public class Enrolment {

    @Id
    private String id;
    private String studentId;   // Email address
    private String studentName; // <--- ADD THIS FIELD
    private String courseId;
    private String status;
    private Instant enrolledAt;

    // Constructors
    public Enrolment() {}

    public Enrolment(String studentId, String studentName, String courseId, String status, Instant enrolledAt) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.courseId = courseId;
        this.status = status;
        this.enrolledAt = enrolledAt;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; } // <--- Getter
    public void setStudentName(String studentName) { this.studentName = studentName; } // <--- Setter

    public String getCourseId() { return courseId; }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getEnrolledAt() { return enrolledAt; }
    public void setEnrolledAt(Instant enrolledAt) { this.enrolledAt = enrolledAt; }
}