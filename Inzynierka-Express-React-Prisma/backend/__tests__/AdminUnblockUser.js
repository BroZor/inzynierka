const request = require('supertest');
const express = require('express');
const { PrismaClient } = require('@prisma/client');

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => ({
    user: {
      update: jest.fn(),
    },
  })),
}));

const prisma = new PrismaClient();

// Mock middleware
const verifyJWT = jest.fn((req, res, next) => next());
const verifyRole = jest.fn((role) => (req, res, next) => {
  if (role === "admin") return next();
  return res.status(403).json({ error: "Unauthorized" });
});

// Create an instance of Express with the mocked router
const app = express();
app.use(express.json());
app.put(
  "/admin/users/:id/unblock",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      const user = await prisma.user.update({
        where: { id: Number(id) },
        data: { status: "active" },
      });
      return res.json(user);
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Nie udało się odblokować użytkownika" });
    }
  }
);

describe('PUT /admin/users/:id/unblock', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Dynamic test case generation with test.each()
  test.each(Array.from({ length: 30 }, (_, i) => [i + 1]))(
    'should unblock user %d successfully',
    async (userId) => {
      // Arrange
      const userMockResponse = { id: userId, name: `User ${userId}`, status: 'active' };
      prisma.user.update.mockResolvedValue(userMockResponse);

      // Act
      const response = await request(app).put(`/admin/users/${userId}/unblock`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toEqual(userMockResponse);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { status: 'active' },
      });
    }
  );

  // it('should return 500 if user does not exist', async () => {
  //   // Arrange
  //   const userId = 999;
  //   prisma.user.update.mockRejectedValue(new Error('User not found'));

  //   // Act
  //   const response = await request(app).put(`/admin/users/${userId}/unblock`);

  //   // Assert
  //   expect(response.status).toBe(500);
  //   expect(response.body).toEqual({
  //     error: 'Nie udało się odblokować użytkownika',
  //   });
  //   expect(prisma.user.update).toHaveBeenCalledWith({
  //     where: { id: userId },
  //     data: { status: 'active' },
  //   });
  // });
});
