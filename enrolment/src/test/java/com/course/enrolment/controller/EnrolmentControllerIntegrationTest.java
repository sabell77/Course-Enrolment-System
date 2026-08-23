package com.course.enrolment.controller;

import com.course.enrolment.model.Course;
import com.course.enrolment.model.Enrolment;
import com.course.enrolment.repository.CourseRepository;
import com.course.enrolment.repository.EnrolmentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class EnrolmentControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EnrolmentRepository enrolmentRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Course savedCourse;
    private final String studentEmail = "student@example.com";

    @BeforeEach
    void setUp() {
        enrolmentRepository.deleteAll();
        courseRepository.deleteAll();

        Course course = new Course();
        course.setCode("CS101");
        course.setTitle("Intro to Computer Science");
        course.setTime(List.of("Monday 08:00 AM - 10:00 AM"));
        course.setLocation("Room 301");
        course.setCapacity(30);
        course.setEnrolledCount(0);

        savedCourse = courseRepository.save(course);
    }

    // ==========================================
    // 1. GET /api/enrolments/timetable
    // ==========================================

    @Test
    @WithMockUser(username = "student@example.com", roles = "STUDENT")
    @DisplayName("GET /api/enrolments/timetable - Should return student timetable")
    void getTimetable_ReturnsEnrolledCourses() throws Exception {
        Enrolment enrolment = new Enrolment(studentEmail, "Jane Doe", savedCourse.getId(), "ENROLLED", java.time.Instant.now());
        enrolmentRepository.save(enrolment);

        mockMvc.perform(get("/api/enrolments/timetable")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].courseCode", is("CS101")))
                .andExpect(jsonPath("$[0].courseTitle", is("Intro to Computer Science")))
                .andExpect(jsonPath("$[0].location", is("Room 301")));
    }

    // ==========================================
    // 2. POST /api/enrolments/enrol
    // ==========================================

    @Test
    @WithMockUser(username = "student@example.com", roles = "STUDENT")
    @DisplayName("POST /api/enrolments/enrol - Should successfully enrol student")
    void enrolCourse_Success_Returns200Ok() throws Exception {
        Map<String, String> requestBody = Map.of(
                "courseId", savedCourse.getId(),
                "studentName", "Jane Doe"
        );

        mockMvc.perform(post("/api/enrolments/enrol")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("ENROLLED")));

        Course updatedCourse = courseRepository.findById(savedCourse.getId()).orElseThrow();
        assertEquals(1, updatedCourse.getEnrolledCount());
    }

    @Test
    @WithMockUser(username = "student@example.com", roles = "STUDENT")
    @DisplayName("POST /api/enrolments/enrol - Should fail on schedule overlap")
    void enrolCourse_ScheduleConflict_ReturnsBadRequest() throws Exception {
        // 1. Seed existing course
        Course conflictingCourse = new Course();
        conflictingCourse.setCode("MATH101");
        conflictingCourse.setTitle("Calculus I");
        conflictingCourse.setTime(List.of("Monday 09:00 AM - 11:00 AM"));
        conflictingCourse.setCapacity(30);
        conflictingCourse.setEnrolledCount(0);
        Course savedMathCourse = courseRepository.save(conflictingCourse);

        // 2. Enrol student in MATH101
        enrolmentRepository.save(new Enrolment(studentEmail, "Jane Doe", savedMathCourse.getId(), "ENROLLED", java.time.Instant.now()));

        // 3. Attempt to enrol in CS101
        Map<String, String> requestBody = Map.of(
                "courseId", savedCourse.getId(),
                "studentName", "Jane Doe"
        );

        mockMvc.perform(post("/api/enrolments/enrol")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isBadRequest());
    }

    // ==========================================
    // 3. POST /api/enrolments/drop
    // ==========================================

    @Test
    @WithMockUser(username = "student@example.com", roles = "STUDENT")
    @DisplayName("POST /api/enrolments/drop - Should drop course and decrement capacity")
    void dropCourse_Success_Returns200Ok() throws Exception {
        savedCourse.setEnrolledCount(1);
        courseRepository.save(savedCourse);
        enrolmentRepository.save(new Enrolment(studentEmail, "Jane Doe", savedCourse.getId(), "ENROLLED", java.time.Instant.now()));

        Map<String, String> requestBody = Map.of(
                "courseId", savedCourse.getId()
        );

        mockMvc.perform(post("/api/enrolments/drop")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Course dropped successfully.")));

        Enrolment droppedEnrolment = enrolmentRepository.findAll().get(0);
        assertEquals("DROPPED", droppedEnrolment.getStatus());

        Course updatedCourse = courseRepository.findById(savedCourse.getId()).orElseThrow();
        assertEquals(0, updatedCourse.getEnrolledCount());
    }
}