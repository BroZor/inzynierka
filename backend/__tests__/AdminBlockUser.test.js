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

// Route to block a user
app.put(
  "/admin/users/:id/block",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      const user = await prisma.user.update({
        where: { id: Number(id) },
        data: {
          status: "blocked",
        },
      });
      return res.json(user);
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Nie udało się zablokować użytkownika" });
    }
  }
);

describe('PUT /admin/users/:id/block', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Dynamic test case generation with test.each()
  test.each(Array.from({ length: 30 }, (_, i) => [i + 1]))(
    'should block user %d successfully',
    async (userId) => {
      // Arrange
      const userMockResponse = { id: userId, name: `User ${userId}`, status: 'blocked' };
      prisma.user.update.mockResolvedValue(userMockResponse);

      // Act
      const response = await request(app).put(`/admin/users/${userId}/block`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toEqual(userMockResponse);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { status: 'blocked' },
      });
    }
  );

  
});
