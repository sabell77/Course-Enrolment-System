package com.course.enrolment.repository;

import com.course.enrolment.model.Enrolment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface EnrolmentRepository extends MongoRepository<Enrolment, String> {
    boolean existsByStudentIdAndCourseIdAndStatus(String studentId, String courseId, String status);
    Optional<Enrolment> findByStudentIdAndCourseIdAndStatus(String studentId, String courseId, String status);
    List<Enrolment> findByStudentIdAndStatus(String studentId, String status);
    long countByStatus(String status);
}