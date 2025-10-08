const io = require('socket.io-client');
const { server } = require('../server');
const { generateToken } = require('../utils/jwt');

describe('Socket.IO', () => {
  let clientSocket;
  const PORT = 3002; // Different port for testing

  beforeAll((done) => {
    server.listen(PORT, () => {
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  afterEach(() => {
    if (clientSocket && clientSocket.connected) {
      clientSocket.disconnect();
    }
  });

  it('should connect with valid token', (done) => {
    const token = generateToken({ userId: 'test_001', role: 'driver' });
    
    clientSocket = io(`http://localhost:${PORT}`, {
      auth: { token },
      transports: ['websocket']
    });

    clientSocket.on('connect', () => {
      expect(clientSocket.connected).toBe(true);
      done();
    });
  });

  it('should reject connection without token', (done) => {
    clientSocket = io(`http://localhost:${PORT}`, {
      transports: ['websocket']
    });

    clientSocket.on('connect_error', (error) => {
      expect(error.message).toContain('Authentication error');
      done();
    });
  });

  it('should reject connection with invalid token', (done) => {
    clientSocket = io(`http://localhost:${PORT}`, {
      auth: { token: 'invalid-token' },
      transports: ['websocket']
    });

    clientSocket.on('connect_error', (error) => {
      expect(error.message).toContain('Authentication error');
      done();
    });
  });
});