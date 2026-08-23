package com.course.enrolment.repository;

import com.course.enrolment.model.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CourseRepository extends MongoRepository<Course, String> {
    
    // Checks if a course code already exists
    boolean existsByCode(String code);
    
    // For search, filtering, and pagination requirement
    Page<Course> findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase(
        String title, String category, Pageable pageable
    );
}