package com.course.enrolment.repository;

import com.course.enrolment.model.Enrolment;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.data.mongo.DataMongoTest;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataMongoTest
class EnrolmentRepositoryTest {

    @Autowired
    private EnrolmentRepository enrolmentRepository;

    private final String studentId = "student@example.com";
    private final String courseId = "course-123";

    @BeforeEach
    void setUp() {
        enrolmentRepository.deleteAll();
    }

    @Test
    @DisplayName("existsByStudentIdAndCourseIdAndStatus - Returns true when match exists")
    void existsByStudentIdAndCourseIdAndStatus_ReturnsTrue() {
        Enrolment enrolment = new Enrolment(studentId, "Jane Doe", courseId, "ENROLLED", Instant.now());
        enrolmentRepository.save(enrolment);

        boolean exists = enrolmentRepository.existsByStudentIdAndCourseIdAndStatus(studentId, courseId, "ENROLLED");

        assertTrue(exists);
    }

    @Test
    @DisplayName("findByStudentIdAndCourseIdAndStatus - Returns enrolment when active match exists")
    void findByStudentIdAndCourseIdAndStatus_ReturnsEnrolment() {
        Enrolment enrolment = new Enrolment(studentId, "Jane Doe", courseId, "ENROLLED", Instant.now());
        enrolmentRepository.save(enrolment);

        Optional<Enrolment> result = enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, courseId, "ENROLLED");

        assertTrue(result.isPresent());
        assertEquals(studentId, result.get().getStudentId());
        assertEquals(courseId, result.get().getCourseId());
    }

    @Test
    @DisplayName("findByStudentIdAndStatus - Returns enrolments matching student and status")
    void findByStudentIdAndStatus_ReturnsMatchingEnrolments() {
        Enrolment activeEnrolment = new Enrolment(studentId, "Jane Doe", courseId, "ENROLLED", Instant.now());
        Enrolment droppedEnrolment = new Enrolment(studentId, "Jane Doe", "course-456", "DROPPED", Instant.now());
        enrolmentRepository.saveAll(List.of(activeEnrolment, droppedEnrolment));

        List<Enrolment> results = enrolmentRepository.findByStudentIdAndStatus(studentId, "ENROLLED");

        assertEquals(1, results.size());
        assertEquals(courseId, results.get(0).getCourseId());
    }

    @Test
    @DisplayName("countByStatus - Returns accurate count for given status")
    void countByStatus_ReturnsCorrectCount() {
        Enrolment enrolment1 = new Enrolment("s1@example.com", "User 1", courseId, "ENROLLED", Instant.now());
        Enrolment enrolment2 = new Enrolment("s2@example.com", "User 2", courseId, "ENROLLED", Instant.now());
        Enrolment enrolment3 = new Enrolment("s3@example.com", "User 3", courseId, "DROPPED", Instant.now());
        enrolmentRepository.saveAll(List.of(enrolment1, enrolment2, enrolment3));

        long enrolledCount = enrolmentRepository.countByStatus("ENROLLED");
        long droppedCount = enrolmentRepository.countByStatus("DROPPED");

        assertEquals(2, enrolledCount);
        assertEquals(1, droppedCount);
    }
}