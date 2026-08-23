package com.course.enrolment.dto;

public class AdminStatsResponse {

    private long totalCourses;
    private long totalStudents;
    private long totalEnrolments;
    private double capacityUtilizationPercentage;

    public AdminStatsResponse() {}

    public AdminStatsResponse(long totalCourses, long totalStudents, long totalEnrolments, double capacityUtilizationPercentage) {
        this.totalCourses = totalCourses;
        this.totalStudents = totalStudents;
        this.totalEnrolments = totalEnrolments;
        this.capacityUtilizationPercentage = capacityUtilizationPercentage;
    }

    public long getTotalCourses() {
        return totalCourses;
    }

    public void setTotalCourses(long totalCourses) {
        this.totalCourses = totalCourses;
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalEnrolments() {
        return totalEnrolments;
    }

    public void setTotalEnrolments(long totalEnrolments) {
        this.totalEnrolments = totalEnrolments;
    }

    public double getCapacityUtilizationPercentage() {
        return capacityUtilizationPercentage;
    }

    public void setCapacityUtilizationPercentage(double capacityUtilizationPercentage) {
        this.capacityUtilizationPercentage = capacityUtilizationPercentage;
    }
}