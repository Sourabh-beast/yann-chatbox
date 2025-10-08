const request = require('supertest');
const { app } = require('../server');
const { generateToken, verifyToken } = require('../utils/jwt');

describe('Authentication', () => {
  describe('POST /api/auth/token', () => {
    it('should issue token with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/token')
        .send({
          userId: 'test_driver_001',
          role: 'driver',
          name: 'Test Driver'
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('userId', 'test_driver_001');
      expect(response.body).toHaveProperty('role', 'driver');
      
      // Verify token is valid
      const decoded = verifyToken(response.body.token);
      expect(decoded.userId).toBe('test_driver_001');
      expect(decoded.role).toBe('driver');
    });

    it('should reject request without userId', async () => {
      const response = await request(app)
        .post('/api/auth/token')
        .send({
          role: 'driver'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.code).toBe('MISSING_FIELDS');
    });

    it('should reject request with invalid role', async () => {
      const response = await request(app)
        .post('/api/auth/token')
        .send({
          userId: 'test_001',
          role: 'invalid_role'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.code).toBe('INVALID_ROLE');
    });
  });

  describe('JWT Utils', () => {
    it('should generate and verify valid token', () => {
      const payload = { userId: 'test_001', role: 'passenger' };
      const token = generateToken(payload);
      
      const decoded = verifyToken(token);
      expect(decoded.userId).toBe('test_001');
      expect(decoded.role).toBe('passenger');
    });

    it('should reject invalid token', () => {
      expect(() => {
        verifyToken('invalid-token');
      }).toThrow('Invalid token');
    });
  });
});