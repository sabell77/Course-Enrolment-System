package com.course.enrolment.service;

import com.course.enrolment.dto.CoursePopularityDto;
import com.course.enrolment.dto.EnrolledStudentDto;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AnalyticsService {

    private final MongoTemplate mongoTemplate;

    public AnalyticsService(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public List<CoursePopularityDto> getMostPopularCourses() {
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.stage("""
                {
                  "$lookup": {
                    "from": "enrolments",
                    "let": { "cId": { "$toString": "$_id" } },
                    "pipeline": [
                      {
                        "$match": {
                          "$expr": {
                            "$and": [
                              { "$eq": [{ "$toString": "$courseId" }, "$$cId"] },
                              { 
                                "$or": [
                                  { "$eq": [{ "$toUpper": { "$ifNull": ["$status", "ENROLLED"] } }, "ENROLLED"] }
                                ]
                              }
                            ]
                          }
                        }
                      }
                    ],
                    "as": "enrolmentsList"
                  }
                }
            """),

            Aggregation.project("code", "title", "capacity", "category")
                .and("enrolmentsList").size().as("totalEnrolled"),

            Aggregation.sort(Sort.Direction.DESC, "totalEnrolled")
        );

        AggregationResults<CoursePopularityDto> results = mongoTemplate.aggregate(
            aggregation, "courses", CoursePopularityDto.class
        );

        return results.getMappedResults();
    }

    public List<EnrolledStudentDto> getStudentsEnrolledInCourse(String courseId) {
      Aggregation aggregation = Aggregation.newAggregation(
          // Stage 1: Match active enrolments for this specific course
          Aggregation.match(
              org.springframework.data.mongodb.core.query.Criteria.where("courseId").is(courseId)
                  .and("status").is("ENROLLED")
          ),
          // Stage 2: Lookup student details from users collection (matching email or _id depending on your model)
          Aggregation.lookup("users", "studentId", "email", "studentInfo"),
          // Stage 3: Unwind student array
          Aggregation.unwind("studentInfo", true),
          // Stage 4: Project needed fields
          Aggregation.project()
              .and("_id").as("enrolmentId")
              .and("studentId").as("studentEmail")
              .and("studentInfo.fullName").as("studentName")
              .and("createdAt").as("enrolledAt")
      );

      AggregationResults<EnrolledStudentDto> results = mongoTemplate.aggregate(
          aggregation, "enrolments", EnrolledStudentDto.class
      );

      return results.getMappedResults();
  }
}