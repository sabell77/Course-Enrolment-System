package com.course.enrolment.dto;

import jakarta.validation.constraints.NotBlank;

public class EnrolRequest {

    @NotBlank(message = "courseId cannot be empty or null")
    private String courseId;

    private String studentName;

    public EnrolRequest() {}

    public EnrolRequest(String courseId, String studentName) {
        this.courseId = courseId;
        this.studentName = studentName;
    }

    public String getCourseId() { return courseId; }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public String getStudentName() { return studentName; } // <-- Getter
    public void setStudentName(String studentName) { this.studentName = studentName; } // <-- Setter
}