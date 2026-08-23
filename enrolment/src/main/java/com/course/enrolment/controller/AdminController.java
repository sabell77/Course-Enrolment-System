package com.course.enrolment.controller;

import com.course.enrolment.dto.AdminStatsResponse;
import com.course.enrolment.dto.CoursePopularityDto;
import com.course.enrolment.dto.EnrolledStudentDto;
import com.course.enrolment.repository.CourseRepository;
import com.course.enrolment.repository.EnrolmentRepository;
import com.course.enrolment.repository.UserRepository;
import com.course.enrolment.service.AnalyticsService;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminController {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrolmentRepository enrolmentRepository;
    private final AnalyticsService analyticsService; // 1. Added field

    // 2. Added AnalyticsService to constructor injection
    public AdminController(
            CourseRepository courseRepository, 
            UserRepository userRepository, 
            EnrolmentRepository enrolmentRepository,
            AnalyticsService analyticsService) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.enrolmentRepository = enrolmentRepository;
        this.analyticsService = analyticsService;
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getAdminStats() {
        long totalCourses = courseRepository.count();
        long totalStudents = userRepository.countByRole("ROLE_STUDENT");
        long totalEnrolments = enrolmentRepository.countByStatus("ENROLLED");

        long totalCapacity = courseRepository.findAll().stream()
                .mapToLong(course -> course.getCapacity())
                .sum();

        double utilization = totalCapacity > 0 
                ? ((double) totalEnrolments / totalCapacity) * 100.0 
                : 0.0;

        double roundedUtilization = Math.round(utilization * 100.0) / 100.0;

        return ResponseEntity.ok(new AdminStatsResponse(
                totalCourses, 
                totalStudents, 
                totalEnrolments, 
                roundedUtilization
        ));
    }

    @GetMapping("/reports/popular-courses")
    public ResponseEntity<List<CoursePopularityDto>> getPopularCourses() {
        return ResponseEntity.ok(analyticsService.getMostPopularCourses());
    }

    @GetMapping("/courses/{courseId}/students")
    public ResponseEntity<List<EnrolledStudentDto>> getEnrolledStudents(@PathVariable String courseId) {
        return ResponseEntity.ok(analyticsService.getStudentsEnrolledInCourse(courseId));
    }
}