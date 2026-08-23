package com.course.enrolment.service;

import com.course.enrolment.dto.TimetableResponse;
import com.course.enrolment.exception.AlreadyEnrolledException;
import com.course.enrolment.exception.CourseFullException;
import com.course.enrolment.exception.ResourceNotFoundException;
import com.course.enrolment.exception.ScheduleConflictException; // Added
import com.course.enrolment.model.Course;
import com.course.enrolment.model.Enrolment;
import com.course.enrolment.model.User;
import com.course.enrolment.repository.CourseRepository;
import com.course.enrolment.repository.EnrolmentRepository;
import com.course.enrolment.repository.UserRepository;
import com.course.enrolment.util.ScheduleParser; // Added
import com.course.enrolment.util.ScheduleParser.TimeSlot; // Added
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EnrolmentService {

    private final EnrolmentRepository enrolmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public EnrolmentService(EnrolmentRepository enrolmentRepository, 
                            CourseRepository courseRepository,
                            UserRepository userRepository) {
        this.enrolmentRepository = enrolmentRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    public List<TimetableResponse> getStudentTimetable(String studentId) {
        List<Enrolment> activeEnrolments = enrolmentRepository.findByStudentIdAndStatus(studentId, "ENROLLED");

        List<String> courseIds = activeEnrolments.stream()
                .map(Enrolment::getCourseId)
                .collect(Collectors.toList());

        List<Course> enrolledCourses = courseRepository.findAllById(courseIds);

        return enrolledCourses.stream()
                .map(course -> new TimetableResponse(
                        course.getId(),
                        course.getCode(),
                        course.getTitle(),
                        course.getTime(),
                        course.getLocation()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public Enrolment enrolCourse(String studentId, String studentNameInput, String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));

        // 1. Resolve student full name
        String resolvedFullName = studentNameInput;
        if (resolvedFullName == null || resolvedFullName.trim().isEmpty()) {
            Optional<User> userOpt = userRepository.findByEmail(studentId);
            resolvedFullName = userOpt.map(User::getName).orElse(studentId);
        }

        // 2. Check if student is already enrolled in this exact course
        Optional<Enrolment> existingEnrolmentOpt = enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, courseId, "ENROLLED");

        if (existingEnrolmentOpt.isPresent()) {
            throw new AlreadyEnrolledException("You are already enrolled in this course.");
        }

        // 3. Schedule Conflict Validation (Check against active enrollments)
        checkForScheduleConflicts(studentId, course);

        // 4. Check course capacity limit
        if (course.getEnrolledCount() >= course.getCapacity()) {
            throw new CourseFullException("Cannot enrol: Course capacity has been reached.");
        }

        // 5. Update course capacity and save enrollment
        course.setEnrolledCount(course.getEnrolledCount() + 1);
        courseRepository.save(course);

        Enrolment enrolment = new Enrolment(studentId, resolvedFullName, courseId, "ENROLLED", Instant.now());
        return enrolmentRepository.save(enrolment);
    }

    private void checkForScheduleConflicts(String studentId, Course targetCourse) {
        if (targetCourse.getTime() == null || targetCourse.getTime().isEmpty()) {
            return;
        }

        // Fetch student's current active enrollments
        List<Enrolment> activeEnrolments = enrolmentRepository.findByStudentIdAndStatus(studentId, "ENROLLED");
        if (activeEnrolments.isEmpty()) {
            return;
        }

        List<String> enrolledCourseIds = activeEnrolments.stream()
                .map(Enrolment::getCourseId)
                .collect(Collectors.toList());

        List<Course> currentlyEnrolledCourses = courseRepository.findAllById(enrolledCourseIds);

        // Parse target course time slots
        List<TimeSlot> targetSlots = targetCourse.getTime().stream()
                .map(ScheduleParser::parse)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        // Compare target course slots against all enrolled course slots
        for (Course existingCourse : currentlyEnrolledCourses) {
            if (existingCourse.getTime() == null) continue;

            List<TimeSlot> existingSlots = existingCourse.getTime().stream()
                    .map(ScheduleParser::parse)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());

            for (TimeSlot targetSlot : targetSlots) {
                for (TimeSlot existingSlot : existingSlots) {
                    if (targetSlot.overlapsWith(existingSlot)) {
                        throw new ScheduleConflictException(
                            String.format("Schedule conflict with %s (%s). Time overlap on %s.",
                                    existingCourse.getCode(), existingCourse.getTitle(), targetSlot.getDay())
                        );
                    }
                }
            }
        }
    }

    @Transactional
    public void dropCourse(String studentId, String courseId) {
        Enrolment enrolment = enrolmentRepository.findByStudentIdAndCourseIdAndStatus(studentId, courseId, "ENROLLED")
                .orElseThrow(() -> new ResourceNotFoundException("Active enrolment record not found for this course."));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));

        enrolment.setStatus("DROPPED");
        enrolmentRepository.save(enrolment);

        course.setEnrolledCount(Math.max(0, course.getEnrolledCount() - 1));
        courseRepository.save(course);
    }

    public List<Enrolment> getStudentEnrolments(String studentId) {
        return enrolmentRepository.findByStudentIdAndStatus(studentId, "ENROLLED");
    }
}