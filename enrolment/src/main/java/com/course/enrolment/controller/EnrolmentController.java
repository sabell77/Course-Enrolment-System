package com.course.enrolment.controller;

import com.course.enrolment.dto.EnrolRequest;
import com.course.enrolment.dto.TimetableResponse;
import com.course.enrolment.model.Enrolment;
import com.course.enrolment.service.EnrolmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrolments")
@CrossOrigin(origins = "*")
public class EnrolmentController {

    private final EnrolmentService enrolmentService;

    public EnrolmentController(EnrolmentService enrolmentService) {
        this.enrolmentService = enrolmentService;
    }

    @PostMapping("/enrol")
    public ResponseEntity<Enrolment> enrolCourse(
            @Valid @RequestBody EnrolRequest request,
            Authentication authentication) {

        // Get student email (id) from Auth token
        String studentId = authentication.getName(); 

        // Get student name from request body OR fallback to studentId/token claim
        String studentName = request.getStudentName(); 

        // Call updated service with 3 arguments
        Enrolment enrolment = enrolmentService.enrolCourse(
            studentId, 
            studentName, 
            request.getCourseId()
        );

        return ResponseEntity.ok(enrolment);
    }

    @PostMapping("/drop")
    public ResponseEntity<Map<String, String>> dropCourse(
            @Valid @RequestBody EnrolRequest request,
            Authentication authentication
    ) {
        String studentId = authentication.getName();
        enrolmentService.dropCourse(studentId, request.getCourseId());
        return ResponseEntity.ok(Map.of("message", "Course dropped successfully."));
    }

    @GetMapping("/my-courses")
    public ResponseEntity<List<Enrolment>> getMyEnrolments(Authentication authentication) {
        String studentId = authentication.getName();
        return ResponseEntity.ok(enrolmentService.getStudentEnrolments(studentId));
    }

    @GetMapping("/timetable")
    public ResponseEntity<List<TimetableResponse>> getMyTimetable(Authentication authentication) {
        String studentId = authentication.getName(); // Extracted from JWT principal
        List<TimetableResponse> timetable = enrolmentService.getStudentTimetable(studentId);
        return ResponseEntity.ok(timetable);
    }
}