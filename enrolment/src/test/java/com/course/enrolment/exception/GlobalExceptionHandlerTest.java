package com.course.enrolment.exception;

import com.course.enrolment.controller.CourseController;
import com.course.enrolment.service.CourseService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class GlobalExceptionHandlerTest {

    private MockMvc mockMvc;

    @Mock
    private CourseService courseService;

    @InjectMocks
    private CourseController courseController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(courseController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("400 Bad Request - DTO Validation Failure")
    void handleMethodArgumentNotValidException_Returns400() throws Exception {
        mockMvc.perform(post("/api/courses")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation Failed"))
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    @DisplayName("401 Unauthorized - Bad Credentials")
    void handleBadCredentialsException_Returns401() throws Exception {
        when(courseService.getCourseById(anyString()))
                .thenThrow(new BadCredentialsException("Invalid credentials"));

        mockMvc.perform(get("/api/courses/course-123"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    @Test
    @DisplayName("404 Not Found - Resource Missing")
    void handleResourceNotFoundException_Returns404() throws Exception {
        when(courseService.getCourseById("invalid-id"))
                .thenThrow(new ResourceNotFoundException("Course not found with id: invalid-id"));

        mockMvc.perform(get("/api/courses/invalid-id"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Course not found with id: invalid-id"));
    }

    @Test
    @DisplayName("409 Conflict - Course Full")
    void handleCourseFullException_Returns409() throws Exception {
        when(courseService.getCourseById(anyString()))
                .thenThrow(new CourseFullException("Course capacity has been reached."));

        mockMvc.perform(get("/api/courses/full-course-id"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Conflict"))
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Course capacity has been reached."));
    }

    @Test
    @DisplayName("409 Conflict - Already Enrolled")
    void handleAlreadyEnrolledException_Returns409() throws Exception {
        when(courseService.getCourseById(anyString()))
                .thenThrow(new AlreadyEnrolledException("Student is already enrolled in this course."));

        mockMvc.perform(get("/api/courses/enrolled-course-id"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Conflict"))
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Student is already enrolled in this course."));
    }

    @Test
    @DisplayName("403 Forbidden - Access Denied")
    void handleAccessDeniedException_Returns403() throws Exception {
        when(courseService.getCourseById(anyString()))
                .thenThrow(new AccessDeniedException("Forbidden action"));

        mockMvc.perform(get("/api/courses/restricted-id"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").value("Forbidden"))
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("You do not have permission to perform this action."));
    }

    @Test
    @DisplayName("400 Bad Request - Generic RuntimeException")
    void handleRuntimeException_Returns400() throws Exception {
        when(courseService.getCourseById(anyString()))
                .thenThrow(new RuntimeException("Invalid operation state."));

        mockMvc.perform(get("/api/courses/bad-state-id"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Invalid operation state."));
    }
}