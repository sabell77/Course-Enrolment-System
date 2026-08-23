package com.course.enrolment.service;

import com.course.enrolment.exception.AlreadyEnrolledException;
import com.course.enrolment.exception.CourseFullException;
import com.course.enrolment.exception.ResourceNotFoundException;
import com.course.enrolment.exception.ScheduleConflictException;
import com.course.enrolment.model.Course;
import com.course.enrolment.model.Enrolment;
import com.course.enrolment.repository.CourseRepository;
import com.course.enrolment.repository.EnrolmentRepository;
import com.course.enrolment.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnrolmentServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private EnrolmentRepository enrolmentRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private EnrolmentService enrolmentService;

    private Course sampleCourse;
    private final String studentId = "student@example.com";
    private final String studentName = "Jane Doe";

    @BeforeEach
    void setUp() {
        sampleCourse = new Course();
        sampleCourse.setId("course-123");
        sampleCourse.setCode("CS101");
        sampleCourse.setTitle("Intro to CS");
        sampleCourse.setTime(List.of("Monday 08:00 AM - 10:00 AM"));
        sampleCourse.setCapacity(30);
        sampleCourse.setEnrolledCount(0);
    }

    // ==========================================
    // 1. enrolCourse Tests
    // ==========================================

    @Test
    @DisplayName("enrolCourse - Success: Creates enrolment and increments enrolledCount")
    void enrolCourse_Success() {
        when(courseRepository.findById("course-123")).thenReturn(Optional.of(sampleCourse));
        when(enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, "course-123", "ENROLLED"))
                .thenReturn(Optional.empty());
        when(enrolmentRepository.findByStudentIdAndStatus(studentId, "ENROLLED")).thenReturn(List.of());
        when(enrolmentRepository.save(any(Enrolment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Enrolment result = enrolmentService.enrolCourse(studentId, studentName, "course-123");

        assertNotNull(result);
        assertEquals(studentId, result.getStudentId());
        assertEquals("course-123", result.getCourseId());
        assertEquals("ENROLLED", result.getStatus());
        assertEquals(1, sampleCourse.getEnrolledCount());

        verify(courseRepository, times(1)).save(sampleCourse);
        verify(enrolmentRepository, times(1)).save(any(Enrolment.class));
    }

    @Test
    @DisplayName("enrolCourse - Throws ResourceNotFoundException when course is not found")
    void enrolCourse_CourseNotFound_ThrowsException() {
        when(courseRepository.findById("non-existent")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> 
            enrolmentService.enrolCourse(studentId, studentName, "non-existent")
        );

        verify(enrolmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("enrolCourse - Throws AlreadyEnrolledException when student is already enrolled")
    void enrolCourse_AlreadyEnrolled_ThrowsException() {
        Enrolment existingEnrolment = new Enrolment(studentId, studentName, "course-123", "ENROLLED", java.time.Instant.now());

        when(courseRepository.findById("course-123")).thenReturn(Optional.of(sampleCourse));
        when(enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, "course-123", "ENROLLED"))
                .thenReturn(Optional.of(existingEnrolment));

        assertThrows(AlreadyEnrolledException.class, () -> 
            enrolmentService.enrolCourse(studentId, studentName, "course-123")
        );

        verify(enrolmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("enrolCourse - Throws ScheduleConflictException when timetables overlap")
    void enrolCourse_ScheduleConflict_ThrowsException() {
        Course existingCourse = new Course();
        existingCourse.setId("course-456");
        existingCourse.setCode("MATH101");
        existingCourse.setTitle("Calculus I");
        existingCourse.setTime(List.of("Monday 09:00 AM - 11:00 AM"));

        Enrolment activeEnrolment = new Enrolment(studentId, studentName, "course-456", "ENROLLED", java.time.Instant.now());

        when(courseRepository.findById("course-123")).thenReturn(Optional.of(sampleCourse));
        when(enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, "course-123", "ENROLLED"))
                .thenReturn(Optional.empty());
        when(enrolmentRepository.findByStudentIdAndStatus(studentId, "ENROLLED")).thenReturn(List.of(activeEnrolment));
        when(courseRepository.findAllById(List.of("course-456"))).thenReturn(List.of(existingCourse));

        assertThrows(ScheduleConflictException.class, () -> 
            enrolmentService.enrolCourse(studentId, studentName, "course-123")
        );

        verify(enrolmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("enrolCourse - Throws CourseFullException when course capacity is reached")
    void enrolCourse_CourseFull_ThrowsException() {
        sampleCourse.setCapacity(30);
        sampleCourse.setEnrolledCount(30);

        when(courseRepository.findById("course-123")).thenReturn(Optional.of(sampleCourse));
        when(enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, "course-123", "ENROLLED"))
                .thenReturn(Optional.empty());
        when(enrolmentRepository.findByStudentIdAndStatus(studentId, "ENROLLED")).thenReturn(List.of());

        assertThrows(CourseFullException.class, () -> 
            enrolmentService.enrolCourse(studentId, studentName, "course-123")
        );

        verify(enrolmentRepository, never()).save(any());
    }

    // ==========================================
    // 2. dropCourse Tests
    // ==========================================

    @Test
    @DisplayName("dropCourse - Success: Updates status to DROPPED and decrements enrolledCount")
    void dropCourse_Success() {
        sampleCourse.setEnrolledCount(1);
        Enrolment activeEnrolment = new Enrolment(studentId, studentName, "course-123", "ENROLLED", java.time.Instant.now());

        when(enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, "course-123", "ENROLLED"))
                .thenReturn(Optional.of(activeEnrolment));
        when(courseRepository.findById("course-123")).thenReturn(Optional.of(sampleCourse));

        enrolmentService.dropCourse(studentId, "course-123");

        assertEquals("DROPPED", activeEnrolment.getStatus());
        assertEquals(0, sampleCourse.getEnrolledCount());

        verify(enrolmentRepository, times(1)).save(activeEnrolment);
        verify(courseRepository, times(1)).save(sampleCourse);
    }

    @Test
    @DisplayName("dropCourse - Throws ResourceNotFoundException when enrolment record is missing")
    void dropCourse_EnrolmentNotFound_ThrowsException() {
        when(enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, "course-123", "ENROLLED"))
                .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> 
            enrolmentService.dropCourse(studentId, "course-123")
        );

        verify(courseRepository, never()).save(any());
    }
}