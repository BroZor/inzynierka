const express = require('express');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();
const router = express.Router();
const bcrypt = require('bcrypt');
const { handleLogin } = require('./authController');
const { handleRefreshToken } = require('./refreshTokenController');
const {handleLogout} = require('./logoutController');
const {returnProfileInfo, updateProfileInfo,updatePassword, deactivateAccount, resetPassword, forgotPassword} = require ('./profileController');
const {handleRegister} = require ('./registerController');
const {getCities,getCountries,getStates} = require('./locationController')
const {createEvent,editEvent, getEventById} = require('./eventsController');

const verifyJWT = require('../middleware/verifyJWT');
const path = require('path');
const multer = require('multer');
const verifyRole = require('../middleware/verifyRole');

const imagesDir = path.join(__dirname, 'uploads', 'images');
// Tworzenie folderu, jeśli nie istnieje
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

// Konfiguracja Multera
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
      cb(null, imagesDir);  // Zapisujemy pliki w folderze uploads/images
  },
  filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const extension = path.extname(file.originalname);  // Zwraca np. .jpg
      cb(null, uniqueSuffix + extension);  // Generowanie unikalnej nazwy pliku
  }
});

// Middleware do uploadu
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },  // Limit pliku: 5MB
  fileFilter: (req, file, cb) => {
      const allowedFileTypes = /jpeg|jpg|png|gif/;
      const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedFileTypes.test(file.mimetype);

      if (extname && mimetype) {
          cb(null, true);
      } else {
          cb(new Error('Only images (jpeg, jpg, png, gif) are allowed!'));
      }
  }
});
router.use('/uploads/images', express.static(path.join(__dirname, 'uploads', 'images')));

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
      return res.status(400).send('No file uploaded');
  }

  // Sprawdzamy, czy plik został zapisany
  console.log('Uploaded file:', req.file);

  // Jeśli plik jest zapisany, odpowiedź serwera
  res.send(`File uploaded successfully: ${req.file.filename}`);
});

//profileController
router.post('/profile-data',verifyJWT,returnProfileInfo);
router.post('/update-profile-data',verifyJWT,verifyRole("user"),updateProfileInfo);
router.post('/change-password',verifyJWT,verifyRole("user"),updatePassword);
router.post('/deactivate-account',verifyJWT,verifyRole("user"),deactivateAccount);
router.post('/reset-password/:token',resetPassword);
router.post('/forgot-password',forgotPassword);

//authController
router.post('/login', handleLogin);
router.post('/register', handleRegister);
//refreshTokenController
router.get('/refresh', handleRefreshToken);
//logoutController.js
router.post('/logout',handleLogout);

//locationController.js
router.get('/countries',getCountries);
router.get('/cities',getCities);
router.get('/states',getStates);

//eventsController.js
router.post('/addevent', verifyJWT, upload.array('images', 5),createEvent);
router.post('/editevent/:eventId', verifyJWT, upload.array('images', 5),editEvent);

router.get('/editevent/:eventId', getEventById);



router.get('/users',verifyJWT, async (req, res) => { //verifyJWT rujnuje program
    try {
      const users = await prisma.user.findMany();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Could not fetch users' });
    }
  });




//do sprawdzenia
router.get('/admin',verifyJWT,verifyRole('admin'),(req,res)=>{
  res.json({ message: `Witaj, adminie ${req.username}` });
})
router.get('/user',verifyJWT,verifyRole('user'),(req,res)=>{
  res.json({ message: `Witaj, user ${req.username}` });
})

router.post('/event/save',async(req,res)=>{
  try{
    const event_id = Number(req.body.event_id);
    const user_id = Number(req.body.user_id);
    const status = req.body.status;
    // sprawdzanie czy dany event i uzytkownik istnieja, jesli nie wyrzuci blad
    const event = await prisma.event_date.findFirstOrThrow({where: {id: event_id}});
    const user = await prisma.user.findFirstOrThrow({where: {id: user_id}});

    console.log(event_id);
    console.log(event);

    //zapisywanie eventu z danym statusem
    const saved_event = await prisma.saved_event.create({
      data: {
        status,
        User_id: user_id,
        Event_Dates_id: event_id
      }
    })
  
    res.status(200).json(saved_event)
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
})

router.post('/event/addOpinion',verifyJWT, async(req,res)=>{
  try{
    const event_id = Number(req.body.eventId);
    const user_id = await prisma.credentials.findFirstOrThrow({where: {login: req.username},select:{id:true}});
    console.log("userid",user_id);
    const description = req.body.description;
    const rating = Number(req.body.rating);
    // sprawdzanie czy dany event i uzytkownik istnieja, jesli nie wyrzuci blad
    const event = await prisma.event.findFirstOrThrow({where: {id: event_id}});
    //sprawdzanie czy uzytkownik dal juz opinie danemu eventowi
    const opinionExists = await prisma.opinion.findFirst({
      where: {User_id: user_id.id, Event_id: event_id}
    })
    if(opinionExists){
      return res.status(400).json({error: "You have already given an opinion to this event!"});
    }
    console.log("userid",user_id);
    //dodawanie opinii
    const opinion = await prisma.opinion.create({
      data: {
        description,
        rating,
        created_at: new Date(),
        status: "active",
        event: {connect: {id: event_id}},
        user: {connect: {id: user_id.id}}
      }
    })
    res.status(200).json(opinion)
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
})

router.get("/getevent/:id", async (req, res) => {
  try{
    const eventId = Number(req.params.id);
    console.log(req.params.id)

    const allDates = await prisma.event_date.findMany({
      where: { Event_id: eventId },
      select: { id: true }
    });
    const event = await prisma.event.findFirst({
      where: { id: eventId },
      include: {
      event_date: {
        select: { date: true, id: true },
        orderBy: { date: 'asc' }
      },
      event_image: { select: { image_path: true } },
      city: { select: { name: true } },
      state: { select: { name: true } },
      country: { select: { name: true } },
      event_category: { select :{category: {select: {name: true}}}},
      event_topic: { select: {topic: {select: {name: true}}}},
      user: { select: { name: true }}
      }
    });
    const averageRating = await prisma.opinion.aggregate({
      where: { Event_id: eventId },
      _avg: { rating: true }
    });
    const averageRatingValue = averageRating._avg.rating;
    event.averageRating = averageRatingValue;
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    const attendanceForDateCount = await prisma.saved_event.groupBy({
      by: ['Event_Dates_id', 'status'],
      where: { Event_Dates_id: { in: allDates.map(date => date.id) } },
      _count: { status: true }
    });
    const attendanceForDate = attendanceForDateCount.map(curr => ({
      event_dates_id: curr.Event_Dates_id,
      status: curr.status,
      _count: curr._count.status
    }));
    event.attendanceForDate = attendanceForDate;
    console.log(attendanceForDate);
    console.log(attendanceForDateCount);
    const attendance = await prisma.saved_event.groupBy({
      by: ['status'],
      where: { Event_Dates_id: { in: allDates.map(date=>date.id)} },
      _count: {
        status: true
      }
    });
    const attendanceSummary = attendance.reduce((acc, curr) => {
      acc[curr.status] = curr._count.status;
      return acc;
    }, {});
    event.attendance = attendanceSummary;

    res.status(200).json({ event });
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
});
router.get('/events/filter',async(req,res)=>{
  try{
    const { search, tags, ticket_cost, country, state, city, startDate, endDate, free } = req.query[0];
    const categoryId = req.query[0].categoryId ? req.query[0].categoryId.map(Number) : [];
    const topicId = req.query[0].topicId ? req.query[0].topicId.map(Number) : [];

    let date_condition = {event_date: {some:{}}};

    if (startDate && endDate) {
      date_condition = { event_date: { some: { date: { gte: new Date(startDate), lte: new Date(endDate) } } } };
    } else if (startDate) {
      date_condition = { event_date: { some: { date: { gte: new Date(startDate) } } } };
    } else if (endDate) {
      date_condition = { event_date: { some: { date: { lte: new Date(endDate) } } } };
    }

    let free_condition = {ticket_cost: {gte: "0"}};
    if(free === "true"){
      free_condition = {ticket_cost: {equals: "0"}};
    }

    let tags_condition = [];
    if (tags) {
      const all_tags = tags.split(",");
      all_tags.forEach(element => {
      tags_condition.push({
        tags: { contains: element }
      });
      });
    } else {
      tags_condition = [{ tags: { contains: '' } }];
    }

    console.log("free_condition",free_condition);
    const search_events = await prisma.event.findMany({
      where: {
      name: { contains: search || undefined },
      OR: tags_condition,
      AND: [
        free_condition,
        date_condition,
        { country: { name: { contains: country || undefined } } },
        { state: { name: { contains: state || undefined } } },
        { city: { name: { contains: city || undefined } } }
      ]
      },
      select: {
      id: true,
      User_id: true,
      name: true,
      status: true,
      tags: true,
      ticket_cost: true,
      description: true,
      country: { select: { name: true } },
      state: { select: { country: { select: { name: true } }, name: true } },
      city: { select: { state: { select: { name: true } }, name: true } },
      event_image: { select: { image_path: true } },
      event_date: {
        select: { date: true },
        orderBy: { date: 'asc' },
        take: 1
      }
      }
    });
    
    let topic_events = []
    let category_topic_events = []
    if(categoryId[0]){
      category_topic_events = await prisma.event_category.findMany({
        where:{
          Category_id: {in: categoryId}
        },
        select:{
          Event_id: true
        }
      })
    }
    if(topicId[0]){
      topic_events = await prisma.event_topic.findMany({
        where:{
          Topic_id: {in:topicId}
        },
        select:{
          Event_id:true
        }
      })
      if(category_topic_events.length > 0){
        const topic_events_ids = topic_events.map(element=>element.Event_id);
        category_topic_events = category_topic_events.filter(element=>topic_events_ids.includes(element.Event_id))
      }
      else {
        category_topic_events = topic_events;
      }
    }
    console.log(category_topic_events)
    if(category_topic_events.length > 0){
      category_topic_events = category_topic_events.map(element=>element.Event_id);
      filtered_events = search_events.filter(element=>category_topic_events.includes(element.id));
    }
    else{
      filtered_events = search_events;
    }

    averageRatings = await prisma.opinion.groupBy({
      by: ['Event_id'],
      _avg: { rating: true }
    });

    averageRatings = averageRatings.reduce((acc, curr) => {
      acc[curr.Event_id] = curr._avg.rating;
      return acc;
    }, {});

    filtered_events = filtered_events.map(event => {
      event.averageRating = averageRatings[event.id];
      return event;
    });

    console.log("filtered_events",filtered_events);

    res.status(200).json(filtered_events);  
  }catch(error){
    console.log(error)
    res.status(500).json({error: "Something went Wrong !!!!"});
  }
});

router.post('/report/event',verifyJWT, async(req,res)=>{
  try{
    const event_id = Number(req.body.eventId);
    const user_id = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
    const description = req.body.description;
    const existingReport = await prisma.report_event.findFirst({
      where: {
      Event_id: event_id,
      User_id: user_id.id,
      status: {not: 'closed'}
      }
    });

    if (existingReport) {
      return res.status(201).json({error: "You have already posted a report for this event and it is not closed."});
    }

    const event = await prisma.event.findFirstOrThrow({where: {id: event_id}});
    if(event.User_id === user_id.id){
      return res.status(202).json({error: "You cannot report your own event."});
    }
    const report = await prisma.report_event.create({
      data: {
      description,
      status: "active",
      event: {connect: {id: event_id}},
      user_report_event_User_idTouser: {connect: {id: event.User_id}}
      }
    });
    res.status(200).json(report);
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
});

router.post('/report/opinion',verifyJWT, async(req,res)=>{
  try{
    const opinion_id = Number(req.body.opinionId);
    const user_id = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
    const description = req.body.description;
    const existingReport = await prisma.report_opinion.findFirst({
      where: {
      Opinion_id: opinion_id,
      User_id: user_id.id,
      status: {not: 'closed'}
      }
    });

    if (existingReport) {
      return res.status(201).json({error: "You have already posted a report for this opinion and it is not closed."});
    }

    const opinion = await prisma.opinion.findFirstOrThrow({where: {id: opinion_id}});
    if(opinion.User_id === user_id.id){
      return res.status(202).json({error: "You cannot report your own opinion."});
    }
    const report = await prisma.report_opinion.create({
      data: {
      description,
      status: "active",
      opinion: {connect: {id: opinion_id}},
      user_report_opinion_User_idTouser: {connect: {id: opinion.User_id}}
      }
    });
    res.status(200).json(report);
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
});

router.get('/event/attendanceForEvent', verifyJWT, async(req,res)=>{
  try{
    const event_id = Number(req.query.eventId);
    const userlogin = await prisma.credentials.findFirstOrThrow({
      where:{login: req.username},
      select:{id:true}
    })

    console.log(event_id);
    const event_date_ids = await prisma.event_date.findMany({
      where: {Event_id: event_id},
      select: {id: true}
    });

    console.log(event_date_ids);
    const attendance = await prisma.saved_event.findMany({
      where: {
        User_id: userlogin.id,
        Event_Dates_id: {in: event_date_ids.map(date=>date.id)},
        status: "attending"
      },
      select: { status: true, event_date: { select: { date: true } }},
      orderBy: { event_date: { date: 'asc' } }
    });
    res.status(200).json(attendance);
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
});

router.get('/event/interestedForEvent', verifyJWT, async(req,res)=>{
  try{
    const event_id = Number(req.query.eventId);
    const userlogin = await prisma.credentials.findFirstOrThrow({
      where:{login: req.username},
      select:{id:true}
    })
    const event_date_ids = await prisma.event_date.findMany({
      where: {Event_id: event_id},
      select: {id: true}
    });
    const interested = await prisma.saved_event.findMany({
      where: {
        User_id: userlogin.id,
        Event_Dates_id: {in: event_date_ids.map(date=>date.id)},
        status: "interested"
      },
      select: { status: true, event_date: { select: { date: true } }},
      orderBy: { event_date: { date: 'asc'} }
    });
    res.status(200).json(interested);
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
});

router.get('/event/opinionsForEvent', verifyJWT, async(req,res)=>{
  try{
    const event_id = Number(req.query.eventId);
    const opinions = await prisma.opinion.findMany({
      where: { Event_id: event_id },
      select: { id: true, user: { select: { name: true } }, description: true, rating: true, created_at: true },
      orderBy: { created_at: 'desc' }
    });

    console.log(opinions);
  
    res.status(200).json(opinions);
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
});

router.get('/event/attendance', verifyJWT, async(req,res)=>{
  try{
    const userlogin = await prisma.credentials.findFirstOrThrow({
      where:{login: req.username},
      select:{id:true}
    })
    const attending = await prisma.saved_event.findMany({
      where:{User_id: userlogin.id, status: "attending"},
      select:{event_date:{select:{date:true,Event_id:true}},status:true}
    })
    res.status(200).send(attending)
  }catch(error){
    console.log(error)
    res.status(500).json({message: error.message})
  }
})

router.get('/event/interested', verifyJWT, async(req,res)=>{
  try{
    const userlogin = await prisma.credentials.findFirstOrThrow({
      where:{login: req.username,},
      select:{id:true}
    })
    const interested = await prisma.saved_event.findMany({
      where:{User_id: userlogin.id, status: "interested"},
      select:{ event_date:{select:{date:true,Event_id:true}},status:true}
    })
    res.status(200).send(interested)
  }catch(error){
    res.status(500).json({message: error.message})
  }
})

router.patch("/event/update/interested",verifyJWT, async(req,res)=>{
  try{
    console.log(req.body);
    const statusNew = req.body.statusNew;
    const statusPrev = req.body.statusPrev;
    const eventDate = req.body.eventDate;
    const eventId = req.body.eventId;
    const userlogin = await prisma.credentials.findFirstOrThrow({
      where:{login: req.username},select:{ id:true}});
    const eventDateId = await prisma.event_date.findFirstOrThrow({
      where:{Event_id:eventId,date: eventDate },select:{id:true}})
    const attendance = await prisma.saved_event.findMany({
      where:{User_id: userlogin.id,Event_Dates_id: eventDateId.id,status: {in:["Interested","Not Interested"]}}})
    if(attendance[0]){
      attendance.forEach(async (att)=>{
        if(att.status == statusPrev){
          const upsert = await prisma.saved_event.update({
            where:{ id: att.id, User_id: userlogin.id,status: statusPrev},data:{status: statusNew}})
          }
        })
      }else{
      const insert = await prisma.saved_event.create({
        data:{status: statusNew, User_id: userlogin.id,Event_Dates_id: eventDateId.id}
      })
    }
    res.send(attendance);
  }catch(error){
    res.status(500).json({message: error.message});
  }
});

router.patch("/event/update/attending",verifyJWT, async(req,res)=>{
  try{
    const statusNew = req.body.statusNew;
    const statusPrev = req.body.statusPrev;
    const eventDate = req.body.eventDate;
    const eventId = req.body.eventId;
    const userlogin = await prisma.credentials.findFirstOrThrow({
      where:{login: req.username},select:{ id:true}});
    const eventDateId = await prisma.event_date.findFirstOrThrow({
      where:{Event_id:eventId, date: eventDate},select:{ id:true}})
    const attendance = await prisma.saved_event.findMany({
      where:{ User_id: userlogin.id,Event_Dates_id: eventDateId.id,status: {in: ["Attending","Not Attending"]}} })
    if(attendance[0]){
      attendance.forEach(async (att)=>{
        if(att.status == statusPrev){
          const upsert = await prisma.saved_event.update({
            where:{id: att.id,User_id: userlogin.id,status: statusPrev},
            data:{status: statusNew }})
        }
      })
    }else{
      const insert = await prisma.saved_event.create({
        data:{status: statusNew,User_id: userlogin.id,Event_Dates_id: eventDateId.id}
      })
    }
    res.send(attendance);
  }catch(error){
    res.status(500).json({message: error.message});
  }
});

router.get('/categories', async(req,res)=>{
  try{
    const categories = await prisma.category.findMany({select: {id:true,name:true}});
    res.json(categories);
  }catch(error){
    res.status(500).json({error: "Could not fetch categories"});
  }
});
router.get('/topics', async(req,res)=>{
  try{
    const topics = await prisma.topic.findMany({select: {id:true,name:true}});
    res.json(topics);
  }catch(error){
    res.status(500).json({error: "Could not fetch topics"});
  }
});





//UWAGA UWAGA
        //Promise.all() jest dobre gdy potrzebujemy wszystkich promises spełnionych! (Wszystko albo nic)

        //ale Promise.all() jest ryzykowne!!!! (realizacja wielu Promises po kolei np. w pętli) 
        //<-- jeżeli któraś promise wywali błąd,
        //to wszystkie następne zostaną całkowicie pominięte i niezarejestrowane!!
        //brak results oraz możliwości dostosowania kodu do wyłapania reszty promises
       
        //
        //Promise.allSettled() zawsze wykona te promises, które może,
        //a dla każdej, która jest błędna wyłapie błąd. 
        //Czyli nie pociągnie za sobą reszty promises, jeśli jedna będzie błędna. Wykona je.





//post
router.post('/event-reports',verifyJWT,verifyRole("admin"), async(req,res)=>{
  //co tu wszystko
  //dla kasi

})
router.post('/opinion-reports',verifyJWT,verifyRole("admin"), async(req,res)=>{
  //co tu wszystko
  //dla kasi

})




  
  

//narazie z chata dla zarysu bo zastanawiam sie ze składnią prisma, "some"
router.get('/events', async (req, res) => {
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
    const formattedEvents = events.map(event => ({
      ...event,
      categories: event.categories.map(cat => cat.category),
      topics: event.topics.map(top => top.topic),
    }));

    res.json(formattedEvents);
  } catch (err) {
    console.error('Error fetching events:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


//admin side of things
router.get('/reports',verifyJWT,verifyRole("admin"),async (req, res) => {
  try {
    const reports = await prisma.report_event.findMany();
    res.json(reports); // Zwracamy dane w formacie JSON
  } catch (error) {
    console.error('Błąd podczas pobierania raportów:', error);
    res.status(500).json({ error: 'Błąd serwera' }); // Zwracamy błąd jako JSON
  }
});

router.get('/reports/:id', async (req, res) => {
  const reportId = parseInt(req.params.id);
  
  try {
    const report = await prisma.report_event.findUnique({
      where: { id: reportId }
    });

    if (report) {
      res.json(report);
    } else {
      res.status(404).json({ error: 'Nie znaleziono raportu' });
    }
  } catch (error) {
    console.error('Błąd podczas pobierania raportu:', error);
    res.status(500).json({ error: 'Błąd serwera' });
  }
});



  module.exports = router;