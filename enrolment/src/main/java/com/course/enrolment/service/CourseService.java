package com.course.enrolment.service;

import com.course.enrolment.exception.ResourceNotFoundException;
import com.course.enrolment.model.Course;
import com.course.enrolment.repository.CourseRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    public Page<Course> getAllCourses(String search, int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).ascending());

        if (search != null && !search.isBlank()) {
            return courseRepository.findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase(search, search, pageable);
        }

        return courseRepository.findAll(pageable);
    }

    public Course getCourseById(String id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }

    public Course createCourse(Course course) {
        return courseRepository.save(course);
    }

    public Course updateCourse(String id, Course courseDetails) {
        Course existingCourse = getCourseById(id);

        if (courseDetails.getCode() != null) existingCourse.setCode(courseDetails.getCode());
        if (courseDetails.getTitle() != null) existingCourse.setTitle(courseDetails.getTitle());
        if (courseDetails.getDescription() != null) existingCourse.setDescription(courseDetails.getDescription());
        if (courseDetails.getCategory() != null) existingCourse.setCategory(courseDetails.getCategory());
        if (courseDetails.getCapacity() > 0) existingCourse.setCapacity(courseDetails.getCapacity());

        return courseRepository.save(existingCourse);
    }

    public void deleteCourse(String id) {
        Course course = getCourseById(id);
        courseRepository.delete(course);
    }
}