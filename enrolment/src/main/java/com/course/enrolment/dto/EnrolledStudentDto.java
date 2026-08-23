package com.course.enrolment.dto;

import java.time.LocalDateTime;

public class EnrolledStudentDto {
    private String enrolmentId;
    private String studentEmail;
    private String studentName;
    private LocalDateTime enrolledAt;

    public EnrolledStudentDto() {}

    public EnrolledStudentDto(String enrolmentId, String studentEmail, String studentName, LocalDateTime enrolledAt) {
        this.enrolmentId = enrolmentId;
        this.studentEmail = studentEmail;
        this.studentName = studentName;
        this.enrolledAt = enrolledAt;
    }

    public String getEnrolmentId() { return enrolmentId; }
    public void setEnrolmentId(String enrolmentId) { this.enrolmentId = enrolmentId; }

    public String getStudentEmail() { return studentEmail; }
    public void setStudentEmail(String studentEmail) { this.studentEmail = studentEmail; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public LocalDateTime getEnrolledAt() { return enrolledAt; }
    public void setEnrolledAt(LocalDateTime enrolledAt) { this.enrolledAt = enrolledAt; }
}