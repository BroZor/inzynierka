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

// Route for restoring the report and event to active
app.put(
  "/admin/reports/events/:id/active",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      // Restore report to active status
      const report = await prisma.report_event.update({
        where: { id: Number(id) },
        data: { status: "active" },
      });

      // Restore the associated event to active status
      await prisma.event.update({
        where: { id: report.Event_id },
        data: { status: "active" },
      });

      return res.json(report);
    } catch (error) {
      console.error("Błąd podczas przywracania zgłoszenia do aktywnego:", error);
      return res
        .status(500)
        .json({ error: "Nie udało się przywrócić zgłoszenia do aktywnego." });
    }
  }
);

// Test cases for activating a report and event
describe('PUT /admin/reports/events/:id/active', () => {
  const reportIds = Array.from({ length: 30 }, (_, index) => index + 1);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Success case
  reportIds.forEach((id) => {
    it(`should restore the report and event to active for report ID ${id}`, async () => {
      const reportMockResponse = { id, Event_id: id, status: 'active' };
      const eventMockResponse = { id, status: 'active' };
      
      prisma.report_event.update.mockResolvedValue(reportMockResponse);
      prisma.event.update.mockResolvedValue(eventMockResponse);

      const response = await request(app).put(`/admin/reports/events/${id}/active`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(reportMockResponse);
      expect(prisma.report_event.update).toHaveBeenCalledWith({
        where: { id },
        data: { status: 'active' },
      });
      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id },
        data: { status: 'active' },
      });
    });
  });


 
  

});
