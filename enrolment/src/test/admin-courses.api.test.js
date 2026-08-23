import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest'; // or 'jest'
import app from '../app.js'; // Import Express app without app.listen()

describe('ADMIN API: /api/admin/courses (Edge Cases & Validation)', () => {
  let adminToken;
  let studentToken;

  beforeEach(async () => {
    // Obtain valid tokens for RBAC tests
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@university.edu', password: 'adminpassword123' });
    adminToken = adminRes.body.token;

    const studentRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student@university.edu', password: 'studentpassword123' });
    studentToken = studentRes.body.token;
  });

  // 1. Authorization & Role-Based Access Control (RBAC)
  describe('Authorization & RBAC', () => {
    it('should return 401 Unauthorized when no JWT token is provided', async () => {
      const res = await request(app).post('/api/admin/courses').send({
        code: 'CS999',
        title: 'Unauthorized Test',
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/unauthorized|token missing/i);
    });

    it('should return 403 Forbidden when a student attempts admin actions', async () => {
      const res = await request(app)
        .post('/api/admin/courses')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          code: 'CS999',
          title: 'Forbidden Test',
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/access denied|forbidden|admin required/i);
    });
  });

  // 2. Payload Validation & Boundary Edge Cases
  describe('Payload Validation & Edge Cases', () => {
    it('should return 400 Bad Request when required fields are missing', async () => {
      const res = await request(app)
        .post('/api/admin/courses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          // Missing 'code' and 'title'
          capacity: 30,
        });

      expect(res.status).toBe(400);
    });

    it('should return 400 Bad Request for zero or negative capacity values', async () => {
      const res = await request(app)
        .post('/api/admin/courses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          code: 'MATH101',
          title: 'Basic Math',
          capacity: -5, // Boundary violation
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/capacity must be greater than zero/i);
    });

    it('should return 409 Conflict when creating a course with a duplicate code', async () => {
      const coursePayload = {
        code: 'DUP101',
        title: 'Duplicate Test Course',
        capacity: 30,
      };

      // Initial creation
      await request(app)
        .post('/api/admin/courses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(coursePayload);

      // Attempt duplicate creation
      const res = await request(app)
        .post('/api/admin/courses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(coursePayload);

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/already exists/i);
    });
  });

  // 3. Dynamic Route Parameter Validation
  describe('Roster Fetching Edge Cases: GET /api/admin/courses/:id/students', () => {
    it('should return 400 Bad Request for malformed MongoDB ObjectIds / IDs', async () => {
      const res = await request(app)
        .get('/api/admin/courses/invalid-mongodb-id-9999/students')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/invalid course id/i);
    });

    it('should return 404 Not Found for non-existent valid ID format', async () => {
      const res = await request(app)
        .get('/api/admin/courses/60f711223344556677889900/students')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(/course not found/i);
    });
  });
});