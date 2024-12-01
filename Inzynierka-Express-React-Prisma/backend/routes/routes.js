const express = require("express");
const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const prisma = new PrismaClient();
const router = express.Router();
const bcrypt = require("bcrypt");
const { handleLogin } = require("./authController");
const { handleRefreshToken } = require("./refreshTokenController");
const { handleLogout } = require("./logoutController");
const {
  returnProfileInfo,
  updateProfileInfo,
  updatePassword,
  deactivateAccount,
  resetPassword,
  forgotPassword,
} = require("./profileController");
const { handleRegister } = require("./registerController");
const { getCities, getCountries, getStates } = require("./locationController");
const {
  createEvent,
  editEvent,
  getEventForEdit,
  cancelEvent,
  updateInterested,
  updateAttending,
  getPromotions,
  promoteEvent,
  createOpinion,
  reportEvent,
  reportOpinion,
  filterEvents,
  getEventFromId,
  deleteOpinion,
  getUserAttendance,
  getUserInterested,
} = require("./createEditEventController");
const { getCategories, getTopics } = require("./categoriesAndTopicController");

const verifyJWT = require("../middleware/verifyJWT");
const path = require("path");
const multer = require("multer");
const verifyRole = require("../middleware/verifyRole");
const { verify } = require("crypto");
const e = require("express");
const { time } = require("console");

const imagesDir = path.join(__dirname, "uploads", "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname);
    cb(null, uniqueSuffix + extension);
  },
});

// Middleware do uploadu
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedFileTypes = /jpeg|jpg|png|gif/;
    const extname = allowedFileTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedFileTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only images (jpeg, jpg, png, gif) are allowed!"));
    }
  },
});
router.use(
  "/uploads/images",
  express.static(path.join(__dirname, "uploads", "images"))
);
router.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded");
  }

  console.log("Uploaded file:", req.file);

  res.send(`File uploaded successfully: ${req.file.filename}`);
});

//profileController
router.get("/profile-data", verifyJWT, returnProfileInfo);

router.post(
  "/update-profile-data",
  verifyJWT,
  verifyRole("user"),
  updateProfileInfo
);
router.post("/change-password", verifyJWT, verifyRole("user"), updatePassword);
router.post(
  "/deactivate-account",
  verifyJWT,
  verifyRole("user"),
  deactivateAccount
);

router.post("/reset-password/:token", resetPassword);
router.post("/forgot-password", forgotPassword);

//authController
router.post("/login", handleLogin);
router.post("/register", handleRegister);
//refreshTokenController
router.get("/refresh", handleRefreshToken);
//logoutController.js
router.post("/logout", handleLogout);

//locationController.js
router.get("/countries", getCountries);
router.get("/cities", getCities);
router.get("/states", getStates);

//createEditEventController.js
router.post("/addevent", verifyJWT, upload.array("images", 5), createEvent);
router.post(
  "/editevent/:eventId",
  verifyJWT,
  upload.array("images", 5),
  editEvent
); //verifyJWT
router.post("/editevent/:eventId/cancel", verifyJWT, cancelEvent); //verifyJWT

router.get("/editevent/:eventId", verifyJWT, getEventForEdit);

router.get("/categories", verifyJWT, getCategories);
router.get("/topics", verifyJWT, getTopics);

/*
router.get('/users',verifyJWT, async (req, res) => { 
    try {
      const users = await prisma.user.findMany();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Could not fetch users' });
    }
});*/

//do sprawdzenia
router.get("/admin", verifyJWT, verifyRole("admin"), (req, res) => {
  res.json({ message: `Witaj, adminie ${req.username}` });
});
router.get("/user", verifyJWT, verifyRole("user"), (req, res) => {
  res.json({ message: `Witaj, user ${req.username}` });
});

/*
router.get('/location',verifyJWT, async (req, res) => {
  try{
    const user_id = await prisma.credentials.findFirst({where: {login: req.username},select:{id:true}});
    const user = await prisma.user.findFirst({where: {Credentials_id: user_id.id},select:{city: {select:{name:true}},state: {select:{name:true}},country: {select:{name:true}}}});
    res.status(200).json(user);
  }catch(error){
    res.status(500).json({error: error.message});
  }
})*/
router.get("/promotions", verifyJWT, getPromotions);
router.post("/event/promotion", verifyJWT, promoteEvent);

router.get("/myevents", verifyJWT, async (req, res) => {
  try {
    const credentials = await prisma.credentials.findFirstOrThrow({
      where: { login: req.username },
      select: { id: true },
    });
    const user_id = await prisma.user.findFirstOrThrow({
      where: { Credentials_id: credentials.id },
      select: { id: true },
    });
    const saved_events = await prisma.saved_event.findMany({
      where: {
        User_id: user_id.id,
        status: { in: ["Attending", "Interested"] },
      },
      select: {
        event_date: {
          select: {
            date: true,
            Event_id: true,
            event: {
              select: {
                id: true,
                name: true,
                description: true,
                city: { select: { name: true } },
                state: { select: { name: true } },
                country: { select: { name: true } },
                ticket_cost: true,
                event_image: { select: { image_path: true } },
                tags: true,
                ticket_cost: true,
                status: true,
                event_promotion: {
                  where: { time_end: { gte: new Date() } },
                  select: {
                    promotion: {
                      select: {
                        name: true,
                        cost: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      distinct: ["Event_Dates_id"],
      orderBy: { event_date: { date: "desc" } },
    });
    const all_events_user = await prisma.event.findMany({
      where: { User_id: user_id.id },
      select: {
        id: true,
        User_id: true,
        name: true,
        description: true,
        city: { select: { name: true } },
        state: { select: { name: true } },
        country: { select: { name: true } },
        ticket_cost: true,
        status: true,
        event_image: { select: { image_path: true } },
        event_date: {
          select: { date: true },
          orderBy: { date: "asc" },
        },
        tags: true,
        event_promotion: {
          where: { time_end: { gte: new Date() } },
          select: {
            promotion: {
              select: {
                name: true,
                cost: true,
              },
            },
            time_end: true,
          },
        },
      },
    });

    const user_events = all_events_user.concat(saved_events);

    const attendance = await prisma.saved_event.findMany({
      where: { User_id: user_id.id, status: "Attending" },
      select: {
        status: true,
        event_date: { select: { date: true, Event_id: true } },
      },
    });

    const interested = await prisma.saved_event.findMany({
      where: { User_id: user_id.id, status: "Interested" },
      select: {
        status: true,
        event_date: { select: { date: true, Event_id: true } },
      },
    });
    data = { user_events, attendance, interested };
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/event/save", verifyJWT, async (req, res) => {
  try {
    const event_id = Number(req.body.event_id);
    const user_id = Number(req.body.user_id);
    const status = req.body.status;
    // sprawdzanie czy dany event i uzytkownik istnieja, jesli nie wyrzuci blad
    const event = await prisma.event_date.findFirstOrThrow({
      where: { id: event_id },
    });
    const user = await prisma.user.findFirstOrThrow({ where: { id: user_id } });

    console.log(event_id);
    console.log(event);

    //zapisywanie eventu z danym statusem
    const saved_event = await prisma.saved_event.create({
      data: {
        status,
        User_id: user_id,
        Event_Dates_id: event_id,
      },
    });

    res.status(200).json(saved_event);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Something went wrong!" });
  }
});

router.post("/event/addOpinion", verifyJWT, createOpinion);

router.get("/getevent/:id", verifyJWT, getEventFromId);

router.get("/events/filter", verifyJWT, filterEvents);

router.post("/report/event", verifyJWT, reportEvent);

router.post("/report/opinion", verifyJWT, reportOpinion);

router.get("/event/attendanceForEvent", verifyJWT, async (req, res) => {
  try {
    const event_id = Number(req.query.eventId);
    const credentials = await prisma.credentials.findFirstOrThrow({
      where: { login: req.username },
      select: { id: true },
    });
    const userlogin = await prisma.user.findFirstOrThrow({
      where: { Credentials_id: credentials.id },
      select: { id: true },
    });
    console.log(event_id);
    const event_date_ids = await prisma.event_date.findMany({
      where: { Event_id: event_id },
      select: { id: true },
    });

    console.log(event_date_ids);
    const attendance = await prisma.saved_event.findMany({
      where: {
        User_id: userlogin.id,
        Event_Dates_id: { in: event_date_ids.map((date) => date.id) },
        status: "attending",
      },
      select: { status: true, event_date: { select: { date: true } } },
      orderBy: { event_date: { date: "asc" } },
    });
    res.status(200).json(attendance);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Something went wrong!" });
  }
});

router.get("/event/interestedForEvent", verifyJWT, async (req, res) => {
  try {
    const event_id = Number(req.query.eventId);

    const credentials = await prisma.credentials.findFirstOrThrow({
      where: { login: req.username },
      select: { id: true },
    });
    const userlogin = await prisma.user.findFirstOrThrow({
      where: { Credentials_id: credentials.id },
      select: { id: true },
    });
    const event_date_ids = await prisma.event_date.findMany({
      where: { Event_id: event_id },
      select: { id: true },
    });
    const interested = await prisma.saved_event.findMany({
      where: {
        User_id: userlogin.id,
        Event_Dates_id: { in: event_date_ids.map((date) => date.id) },
        status: "interested",
      },
      select: { status: true, event_date: { select: { date: true } } },
      orderBy: { event_date: { date: "asc" } },
    });
    res.status(200).json(interested);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Something went wrong!" });
  }
});

router.get("/event/opinionsForEvent", verifyJWT, async (req, res) => {
  try {
    const credentials = await prisma.credentials.findFirstOrThrow({
      where: { login: req.username },
      select: { id: true },
    });
    const user = await prisma.user.findFirstOrThrow({
      where: { Credentials_id: credentials.id },
      select: { id: true },
    });
    const event_id = Number(req.query.eventId);
    data = {};
    const opinions = await prisma.opinion.findMany({
      where: { Event_id: event_id, User_id: { not: user.id } },
      select: {
        id: true,
        user: { select: { name: true, picture: true } },
        description: true,
        rating: true,
        created_at: true,
      },
      orderBy: { created_at: "desc" },
    });
    const userOpinion = await prisma.opinion.findFirst({
      where: { Event_id: event_id, User_id: user.id },
    });
    if (userOpinion) {
      data.userOpinion = userOpinion;
    }
    data.opinions = opinions;
    res.status(200).json(data);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
});

router.delete("/event/deleteOpinion", verifyJWT, deleteOpinion);

router.get("/event/attendance", verifyJWT, getUserAttendance);

router.get("/event/interested", verifyJWT, getUserInterested);

router.patch("/event/update/interested", verifyJWT, updateInterested);

router.patch("/event/update/attending", verifyJWT, updateAttending);

router.get(
  "/admin/getevent/:id",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    try {
      const eventId = Number(req.params.id);
      console.log(req.params.id);

      const allDates = await prisma.event_date.findMany({
        where: { Event_id: eventId },
        select: { id: true },
      });
      const event = await prisma.event.findFirst({
        where: { id: eventId },
        include: {
          event_date: {
            select: { date: true, id: true },
            orderBy: { date: "asc" },
          },
          event_image: { select: { image_path: true } },
          city: { select: { name: true } },
          state: { select: { name: true } },
          country: { select: { name: true } },
          event_category: { select: { category: { select: { name: true } } } },
          event_topic: { select: { topic: { select: { name: true } } } },
          user: { select: { name: true } },
        },
      });
      const averageRating = await prisma.opinion.aggregate({
        where: { Event_id: eventId },
        _avg: { rating: true },
      });
      const averageRatingValue = averageRating._avg.rating;
      event.averageRating = averageRatingValue;
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      const attendanceForDateCount = await prisma.saved_event.groupBy({
        by: ["Event_Dates_id", "status"],
        where: { Event_Dates_id: { in: allDates.map((date) => date.id) } },
        _count: { status: true },
      });
      const attendanceForDate = attendanceForDateCount.map((curr) => ({
        event_dates_id: curr.Event_Dates_id,
        status: curr.status,
        _count: curr._count.status,
      }));
      event.attendanceForDate = attendanceForDate;
      console.log(attendanceForDate);
      console.log(attendanceForDateCount);
      const attendance = await prisma.saved_event.groupBy({
        by: ["status"],
        where: { Event_Dates_id: { in: allDates.map((date) => date.id) } },
        _count: {
          status: true,
        },
      });
      const attendanceSummary = attendance.reduce((acc, curr) => {
        acc[curr.status] = curr._count.status;
        return acc;
      }, {});
      event.attendance = attendanceSummary;

      res.status(200).json({ event });
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: "Something went wrong!" });
    }
  }
);

// Trasa do pobierania użytkowników
router.get("/admin/users", verifyJWT, verifyRole("admin"), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        admin: 0,
      },
      select: {
        id: true,
        name: true,
        status: true,
      },
    });
    return res.json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Nie udało się pobrać użytkowników" });
  }
});

// Blokowanie użytkownika
router.put(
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

// Odblokowywanie użytkownika
router.put(
  "/admin/users/:id/unblock",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      const user = await prisma.user.update({
        where: { id: Number(id) },
        data: {
          status: "active",
        },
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
// Pobieranie zgłoszeń wydarzeń z filtrem statusu
router.get(
  "/admin/reports/events",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { status } = req.query; // Pobieramy opcjonalny parametr status

    try {
      const eventReports = await prisma.report_event.findMany({
        where: {
          status: status || undefined, // Jeśli status jest podany, filtrujemy po statusie
        },
        select: {
          id: true,
          description: true,
          status: true,
          Event_id: true,
          user_report_event_User_idTouser: {
            select: {
              id: true,
              name: true,
            },
          },
          event: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      const eventReportsWithLinks = eventReports.map((report) => ({
        ...report,
        eventLink: report.event ? `/events/${report.event.id}` : null,
      }));

      return res.json(eventReportsWithLinks);
    } catch (error) {
      console.error("Błąd podczas pobierania zgłoszeń wydarzeń:", error);
      return res
        .status(500)
        .json({ error: "Nie udało się pobrać zgłoszeń wydarzeń." });
    }
  }
);

// Rozpatrzenie zgłoszenia (resolve) i ukrycie wydarzenia
router.put(
  "/admin/reports/events/:id/resolve",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      // Rozwiązanie zgłoszenia
      const report = await prisma.report_event.update({
        where: { id: Number(id) },
        data: { status: "resolved" },
      });

      // Ukrycie powiązanego wydarzenia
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

// Umorzenie zgłoszenia (dismiss) i przywrócenie wydarzenia
router.put(
  "/admin/reports/events/:id/dismiss",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      // Umorzenie zgłoszenia
      const report = await prisma.report_event.update({
        where: { id: Number(id) },
        data: { status: "dismissed" },
      });

      // Przywrócenie powiązanego wydarzenia
      await prisma.event.update({
        where: { id: report.Event_id },
        data: { status: "active" },
      });

      return res.json(report);
    } catch (error) {
      console.error("Błąd podczas umarzania zgłoszenia:", error);
      return res
        .status(500)
        .json({ error: "Nie udało się umorzyć zgłoszenia." });
    }
  }
);
router.put(
  "/admin/reports/events/:id/active",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      // Przywrócenie zgłoszenia do aktywnego statusu
      const report = await prisma.report_event.update({
        where: { id: Number(id) },
        data: { status: "active" },
      });

      // Przywrócenie powiązanego wydarzenia do aktywnego statusu
      await prisma.event.update({
        where: { id: report.Event_id },
        data: { status: "active" },
      });

      return res.json(report);
    } catch (error) {
      console.error(
        "Błąd podczas przywracania zgłoszenia do aktywnego:",
        error
      );
      return res
        .status(500)
        .json({ error: "Nie udało się przywrócić zgłoszenia do aktywnego." });
    }
  }
);

// Pobieranie zgłoszeń opinii z filtrem statusu
router.get(
  "/admin/reports/opinions",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { status } = req.query;

    try {
      const opinionReports = await prisma.report_opinion.findMany({
        where: {
          status: status || undefined,
        },
        select: {
          id: true,
          description: true,
          status: true,
          Opinion_id: true,
          user_report_opinion_User_idTouser: {
            select: { name: true },
          },
          opinion: {
            select: {
              id: true,
              rating: true,
              description: true,
              Event_id: true,
              User_id: true,
              status: true,
              event: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });
      return res.json(opinionReports);
    } catch (error) {
      console.error("Error fetching opinion reports:", error);
      return res
        .status(500)
        .json({ error: "Failed to fetch opinion reports." });
    }
  }
);

router.put(
  "/admin/reports/opinions/:id/resolve",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      const report = await prisma.report_opinion.update({
        where: { id: Number(id) },
        data: { status: "resolved" },
      });

      const opinionId = report.Opinion_id;
      await prisma.opinion.update({
        where: { id: opinionId },
        data: { status: "blocked" },
      });

      return res.json(report);
    } catch (error) {
      console.error("Error resolving opinion report:", error);
      return res
        .status(500)
        .json({ error: "Failed to update opinion report." });
    }
  }
);

// Dismissing an opinion report
router.put(
  "/admin/reports/opinions/:id/dismiss",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      const report = await prisma.report_opinion.update({
        where: { id: Number(id) },
        data: { status: "dismissed" },
      });

      // Then, change the status of the associated opinion to 'active'
      const opinionId = report.Opinion_id; // Get the opinion ID from the report
      await prisma.opinion.update({
        where: { id: opinionId },
        data: { status: "active" },
      });

      return res.json(report);
    } catch (error) {
      console.error("Error dismissing opinion report:", error);
      return res
        .status(500)
        .json({ error: "Failed to update opinion report." });
    }
  }
);

// New route to handle setting the status to "active"
router.put(
  "/admin/reports/opinions/:id/active",
  verifyJWT,
  verifyRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    try {
      // Update the status of the report to "active"
      const report = await prisma.report_opinion.update({
        where: { id: Number(id) },
        data: { status: "active" },
      });

      // You can also update the status of the associated opinion if required
      const opinionId = report.Opinion_id;
      await prisma.opinion.update({
        where: { id: opinionId },
        data: { status: "active" }, // Set the opinion status to "active"
      });

      return res.json(report);
    } catch (error) {
      console.error("Error making opinion report active:", error);
      return res
        .status(500)
        .json({ error: "Failed to update opinion report to active." });
    }
  }
);

router.post(
  "/addevent",
  verifyJWT,
  upload.array("images", 5),
  async (req, res) => {
    const {
      eventName,
      description,
      tags,
      website,
      ticket_cost,
      Country_id,
      State_id,
      City_id,
      topics,
      categories,
      eventDates,
    } = req.body;

    try {
      // Znalezienie użytkownika po nazwie
      const foundCredentials = await prisma.credentials.findUnique({
        where: {
          login: req.username,
        },
      });

      if (!foundCredentials) {
        return res.status(404).json({ message: "Credentials not found" });
      }

      // Teraz użyj id z foundCredentials do wyszukania użytkownika
      const foundUser = await prisma.user.findFirst({
        where: {
          Credentials_id: foundCredentials.id, // Użyj Credentials_id
        },
      });

      if (!foundUser) {
        return res.status(404).json({ message: "User not found" });
      }

      console.log("znaleziono uzytkownika ", foundUser);
      //na potrzeby Postmana w trybie form-data, który wysyła tylko dane typu String

      const parsedCountryId = parseInt(Country_id, 10);
      const parsedStateId = parseInt(State_id, 10);
      const parsedCityId = parseInt(City_id, 10);
      //lub
      /*  
        const parsedCategories = categories ? categories.split(',').map(id => parseInt(id.trim(), 10)) : [];
        const parsedTopics = topics ? topics.split(',').map(id => parseInt(id.trim(), 10)) : [];
        const parsedEventDates = eventDates ? eventDates.split(',').map(date => new Date(date.trim())) : [];
      */
      const parsedCategories = Array.isArray(categories)
        ? categories.map((id) => parseInt(id, 10))
        : [];
      const parsedTopics = Array.isArray(topics)
        ? topics.map((id) => parseInt(id, 10))
        : [];
      const parsedEventDates = Array.isArray(eventDates)
        ? eventDates.map((date) => new Date(date))
        : [];

      const status = "active";
      // Utworzenie nowego wydarzenia
      const newEvent = await prisma.event.create({
        data: {
          name: eventName,
          description,
          status: status,
          tags,
          website,
          ticket_cost,
          User_id: foundUser.id,
          Country_id: parsedCountryId,
          State_id: parsedStateId,
          City_id: parsedCityId,
        },
      });

      // Zapis kategorii, jeśli są
      if (parsedCategories.length > 0) {
        const categoryPromises = parsedCategories.map(async (categoryId) => {
          return await prisma.event_category.create({
            data: {
              Event_id: newEvent.id,
              Category_id: categoryId,
            },
          });
        });
        await Promise.all(categoryPromises);
      }

      // Zapis tematów, jeśli są
      if (parsedTopics.length > 0) {
        const topicPromises = parsedTopics.map(async (topicId) => {
          return await prisma.event_topic.create({
            data: {
              Event_id: newEvent.id,
              Topic_id: topicId,
            },
          });
        });
        await Promise.all(topicPromises);
      }

      // Zapis dat wydarzeń, jeśli są
      if (parsedEventDates && parsedEventDates.length > 0) {
        const datePromises = parsedEventDates.map(async (date) => {
          // Przekształć datę, aby była w lokalnej strefie czasowej
          const localDate = new Date(
            date.getTime() + Math.abs(date.getTimezoneOffset() * 60000)
          );

          await prisma.event_date.create({
            data: {
              date: localDate, // Zapisywanie daty jako lokalnej
              Event_id: newEvent.id,
            },
          });
        });
        await Promise.allSettled(datePromises);
      }

      // Zapis przesłanych zdjęć do event_image
      if (req.files && req.files.length > 0) {
        const imagePromises = req.files.map((file) => {
          return prisma.event_image.create({
            data: {
              image_path: `/uploads/images/${file.filename}`,
              Event_id: newEvent.id,
            },
          });
        });
        await Promise.allSettled(imagePromises);
      }

      res
        .status(201)
        .json({ message: "Event created successfully", event: newEvent });
    } catch (err) {
      console.error("Error creating event:", err);
      res.status(500).json({ message: "Server error", error: err });
    }
  }
);

router.post(
  "/editevent/:eventId",
  upload.array("images", 5),
  async (req, res) => {
    const {
      eventName,
      description,
      status,
      tags,
      website,
      ticket_cost,
      UserName,
      Country_id,
      State_id,
      City_id,
      topics,
      categories,
      eventDates,
      imagesToDelete,
    } = req.body;
    const { eventId } = req.params;

    try {
      // Znalezienie użytkownika po nazwie
      const user = await prisma.user.findUnique({ where: { name: UserName } });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Sprawdzenie, czy event istnieje
      const existingEvent = await prisma.event.findUnique({
        where: { id: parseInt(eventId) },
      });
      if (!existingEvent) {
        return res.status(404).json({ message: "Event not found" });
      }

      // Na potrzeby Postmana w trybie form-data, który wysyła tylko dane typu String
      const parsedCountryId = parseInt(Country_id, 10);
      const parsedStateId = parseInt(State_id, 10);
      const parsedCityId = parseInt(City_id, 10);
      const parsedCategories = categories
        ? categories.split(",").map((id) => parseInt(id.trim(), 10))
        : [];
      const parsedTopics = topics
        ? topics.split(",").map((id) => parseInt(id.trim(), 10))
        : [];
      const parsedEventDates = eventDates
        ? eventDates.split(",").map((date) => new Date(date.trim()))
        : [];

      // Aktualizacja podstawowych informacji o wydarzeniu
      const updatedEvent = await prisma.event.update({
        where: { id: parseInt(eventId) },
        data: {
          name: eventName,
          description,
          status,
          tags,
          website,
          ticket_cost,
          Country_id: parsedCountryId,
          State_id: parsedStateId,
          City_id: parsedCityId,
        },
      });

      // Aktualizacja kategorii
      if (parsedCategories && parsedCategories.length > 0) {
        await prisma.event_category.deleteMany({
          where: { Event_id: parseInt(eventId) },
        });

        const categoryPromises = parsedCategories.map(async (categoryId) => {
          await prisma.event_category.create({
            data: { Event_id: parseInt(eventId), Category_id: categoryId },
          });
        });
        await Promise.allSettled(categoryPromises);
      }

      // Aktualizacja tematów
      if (parsedTopics && parsedTopics.length > 0) {
        await prisma.event_topic.deleteMany({
          where: { Event_id: parseInt(eventId) },
        });

        const topicPromises = parsedTopics.map(async (topicId) => {
          await prisma.event_topic.create({
            data: { Event_id: parseInt(eventId), Topic_id: topicId },
          });
        });
        await Promise.allSettled(topicPromises);
      }

      // Aktualizacja dat wydarzenia
      if (parsedEventDates && parsedEventDates.length > 0) {
        await prisma.event_date.deleteMany({
          where: { Event_id: parseInt(eventId) },
        });

        const datePromises = parsedEventDates.map(async (date) => {
          await prisma.event_date.create({
            data: { date: new Date(date), Event_id: parseInt(eventId) },
          });
        });
        await Promise.allSettled(datePromises);
      }

      // Usunięcie wybranych zdjęć
      if (imagesToDelete && imagesToDelete.length > 0) {
        const parsedImagesToDelete = imagesToDelete
          .split(",")
          .map((imagePath) => imagePath.trim());

        const deleteImagePromises = parsedImagesToDelete.map(
          async (imagePath) => {
            // Znajdź obraz w bazie danych
            const imageRecord = await prisma.event_image.findFirst({
              where: { image_path: imagePath, Event_id: parseInt(eventId) },
            });

            if (imageRecord) {
              // Usuń obraz z bazy danych
              await prisma.event_image.delete({
                where: { id: imageRecord.id },
              });

              // Usuń plik z serwera
              const filePath = path.join(
                __dirname,
                "..",
                "public",
                imageRecord.image_path
              );
              if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath); // Usuń plik z serwera
              }
            }
          }
        );

        await Promise.allSettled(deleteImagePromises);
      }

      // Dodanie nowych zdjęć
      if (req.files && req.files.length > 0) {
        const imagePromises = req.files.map((file) => {
          return prisma.event_image.create({
            data: {
              image_path: `/uploads/images/${file.filename}`,
              Event_id: parseInt(eventId),
            },
          });
        });
        await Promise.allSettled(imagePromises);
      }

      res
        .status(200)
        .json({ message: "Event updated successfully", event: updatedEvent });
    } catch (err) {
      console.error("Error updating event:", err);
      res.status(500).json({ message: "Server error", error: err });
    }
  }
);

//narazie z chata dla zarysu bo zastanawiam sie ze składnią prisma, "some"
router.get("/events", verifyJWT, async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      include: {
        categories: {
          include: {
            category: true,
          },
        },
        topics: {
          include: {
            topic: true,
          },
        },
        event_dates: true,
        event_images: true,
        city: true,
        state: true,
        country: true,
      },
    });
    const formattedEvents = events.map((event) => ({
      ...event,
      categories: event.categories.map((cat) => cat.category),
      topics: event.topics.map((top) => top.topic),
    }));

    res.json(formattedEvents);
  } catch (err) {
    console.error("Error fetching events:", err);
    res.status(500).json({ message: "Server error" });
  }
});

//admin side of things
router.get("/reports", verifyJWT, verifyRole("admin"), async (req, res) => {
  try {
    const reports = await prisma.report_event.findMany();
    res.json(reports); // Zwracamy dane w formacie JSON
  } catch (error) {
    console.error("Błąd podczas pobierania raportów:", error);
    res.status(500).json({ error: "Błąd serwera" }); // Zwracamy błąd jako JSON
  }
});

router.get("/reports/:id", async (req, res) => {
  const reportId = parseInt(req.params.id);

  try {
    const report = await prisma.report_event.findUnique({
      where: { id: reportId },
    });

    if (report) {
      res.json(report);
    } else {
      res.status(404).json({ error: "Nie znaleziono raportu" });
    }
  } catch (error) {
    console.error("Błąd podczas pobierania raportu:", error);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

module.exports = router;
