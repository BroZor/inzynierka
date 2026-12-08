const request = require('supertest');
const express = require('express');
const { PrismaClient } = require('@prisma/client');

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => ({
    report_event: {
      update: jest.fn(),
    },
    event: {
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

// Route to resolve the report and hide the event
app.put(
  "/admin/reports/events/:id/resolve",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      // Resolve the report
      const report = await prisma.report_event.update({
        where: { id: Number(id) },
        data: { status: "resolved" },
      });

      // Hide the related event
      await prisma.event.update({
        where: { id: report.Event_id },
        data: { status: "hidden" },
      });

      return res.json(report);
    } catch (error) {
      console.error("Błąd podczas rozpatrywania zgłoszenia:", error);
      return res
        .status(500)
        .json({ error: "Nie udało się rozwiązać zgłoszenia." });
    }
  }
);

describe('PUT /admin/reports/events/:id/resolve', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should resolve the report and hide the event successfully', async () => {
    // Arrange
    const reportMockResponse = { id: 1, Event_id: 1, status: 'resolved' };
    const eventMockResponse = { id: 1, status: 'hidden' };
    

    prisma.report_event.update.mockResolvedValue(reportMockResponse);
    prisma.event.update.mockResolvedValue(eventMockResponse);

    // Act
    const response = await request(app).put('/admin/reports/events/1/resolve');

    // Assert
    expect(response.status).toBe(200);
    expect(response.body).toEqual(reportMockResponse);
    expect(prisma.report_event.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'resolved' },
    });
    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'hidden' },
    });
  });

  
});
