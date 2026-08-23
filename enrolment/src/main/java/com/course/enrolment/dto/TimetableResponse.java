package com.course.enrolment.dto;

import java.util.List;

public class TimetableResponse {

    private String courseId;
    private String courseCode;
    private String courseTitle;
    private List<String> time;
    private String location;

    public TimetableResponse(String courseId, String courseCode, String courseTitle, List<String> time, String location) {
        this.courseId = courseId;
        this.courseCode = courseCode;
        this.courseTitle = courseTitle;
        this.time = time;
        this.location = location;
    }

    public String getCourseId() { return courseId; }
    public String getCourseCode() { return courseCode; }
    public String getCourseTitle() { return courseTitle; }
    public List<String> getTime() { return time; }
    public String getLocation() { return location; }
}
