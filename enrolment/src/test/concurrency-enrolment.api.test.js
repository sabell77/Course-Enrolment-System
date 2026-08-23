import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest'; 
import app from '../index.js'; 

describe('CONCURRENCY API TEST: Course Enrolment Race Condition', () => {
  let testCourseId;
  const studentTokens = [];

  beforeEach(async () => {
    // 1. Authenticate Admin and create a course with a hard capacity of 1
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@university.edu', password: 'adminpassword123' });

    const adminToken = adminLogin.body.token;

    const courseRes = await request(app)
      .post('/api/admin/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: `RACE-${Date.now()}`,
        title: 'High Concurrency Testing 101',
        capacity: 1, // Strictly 1 seat available
      });

    testCourseId = courseRes.body.id || courseRes.body._id;

    // 2. Generate/Login 5 distinct students concurrently to get valid Bearer tokens
    const studentLogins = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'student1@university.edu', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'student2@university.edu', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'student3@university.edu', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'student4@university.edu', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'student5@university.edu', password: 'password123' }),
    ]);

    studentLogins.forEach((res) => studentTokens.push(res.body.token));
  });

  it('should allow exactly 1 student to enrol and reject the other 4 during simultaneous requests', async () => {
    // 1. Dispatch 5 simultaneous HTTP POST requests at the exact same millisecond
    const enrolmentPromises = studentTokens.map((token) =>
      request(app)
        .post(`/api/courses/${testCourseId}/enrol`)
        .set('Authorization', `Bearer ${token}`)
        .send()
    );

    // Wait for all 5 requests to settle
    const responses = await Promise.all(enrolmentPromises);

    // 2. Filter responses by status code
    const successfulEnrolments = responses.filter((res) => res.status === 200 || res.status === 201);
    const rejectedEnrolments = responses.filter((res) => res.status === 400 || res.status === 409);

    // 3. CONCURRENCY ASSERTIONS
    // Exactly 1 request must succeed
    expect(successfulEnrolments.length).toBe(1);

    // Remaining 4 requests must fail with a capacity/conflict error
    expect(rejectedEnrolments.length).toBe(4);
    rejectedEnrolments.forEach((res) => {
      expect(res.body.message).toMatch(/course is full|capacity reached|no seats available/i);
    });

    // 4. VERIFY DATABASE CONSISTENCY
    // Fetch course details and verify enrolled count strictly equals capacity (1)
    const updatedCourseRes = await request(app)
      .get(`/api/courses/${testCourseId}`)
      .set('Authorization', `Bearer ${studentTokens[0]}`);

    expect(updatedCourseRes.body.totalEnrolled).toBe(1);
    expect(updatedCourseRes.body.totalEnrolled).toBeLessThanOrEqual(updatedCourseRes.body.capacity);
  });
});