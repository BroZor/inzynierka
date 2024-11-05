const express = require('express');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();
const router = express.Router();
const bcrypt = require('bcrypt');
const { handleLogin } = require('./authController');
const { handleRefreshToken } = require('./refreshTokenController');
const {handleLogout} = require('./logoutController');
const {returnProfileInfo, updateProfileInfo} = require ('./profileController');
const {handleRegister} = require ('./registerController');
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


router.get('/users',verifyJWT, async (req, res) => { //verifyJWT rujnuje program
    try {
      const users = await prisma.user.findMany();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Could not fetch users' });
    }
  });
//router.post('/profile',verifyJWT,handleProfileInfo);
router.post('/login', handleLogin);
router.get('/refresh', handleRefreshToken);
router.post('/logout',handleLogout);
router.post('/register', handleRegister);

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


router.get('/countries', async(req,res)=>{
  try{
    const countries = await prisma.country.findMany({select: {id:true,name:true}});
    res.json(countries);
  }catch(error){
    res.status(500).json({error: "Could not fetch countries"});
  }
});

router.get('/states', async (req, res) => {
  try {
    const country = Number(req.query.country); 
    console.log(country);
  
    const states = await prisma.state.findMany({
      where: { Country_id: country },
      select: { id: true, name: true } 
    });
    res.json(states);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Could not fetch States" });
  }
});


router.get('/cities', async (req, res) => {
  try {
    const state = Number(req.query.state);
    console.log(state);
  
    const cities = await prisma.city.findMany({
      where: { State_id: state },
      select: { id: true, name: true }
    });
    res.json(cities);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Could not fetch Cities" });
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
router.post('/profile-data',verifyJWT,returnProfileInfo);
router.post('/update-profile-data',verifyJWT,updateProfileInfo);


//czy post czy get nie wiem
router.post('/event-reports',verifyJWT,verifyRole("admin", async(req,res)=>{
  //co tu wszystko
  //dla kasi

}))
router.post('/opinion-reports',verifyJWT,verifyRole("admin", async(req,res)=>{
  //co tu wszystko
  //dla kasi

}))



router.post('/addevent', verifyJWT, upload.array('images', 5), async (req, res) => {
          const { eventName, description, tags, website, ticket_cost, Country_id, State_id, City_id, topics, categories, eventDates } = req.body;
          

          try {
            // Znalezienie użytkownika po nazwie
            const foundCredentials = await prisma.credentials.findUnique({
              where: {
                  login: req.username,
              },
          });
          
          if (!foundCredentials) {
              return res.status(404).json({ message: 'Credentials not found' });
          }
          
          // Teraz użyj id z foundCredentials do wyszukania użytkownika
          const foundUser = await prisma.user.findFirst({
            where: {
                Credentials_id: foundCredentials.id, // Użyj Credentials_id
            },
        });
          
          if (!foundUser) {
              return res.status(404).json({ message: 'User not found' });
          }
          
          
          console.log("user found ",foundUser);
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
            const parsedCategories = Array.isArray(categories) ? categories.map(id => parseInt(id, 10)) : [];
            const parsedTopics = Array.isArray(topics) ? topics.map(id => parseInt(id, 10)) : [];
            const parsedEventDates = Array.isArray(eventDates) ? eventDates.map(date => new Date(date)) : [];
    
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
                Country_id:parsedCountryId,
                State_id:parsedStateId,
                City_id:parsedCityId,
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
                const localDate = new Date(date.getTime() + Math.abs(date.getTimezoneOffset() * 60000));
                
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
                      }
                  });
              });
              await Promise.allSettled(imagePromises);
            }
        
            res.status(201).json({ message: 'Event created successfully', event: newEvent });
          } catch (err) {
            console.error('Error creating event:', err);
            res.status(500).json({ message: 'Server error', error: err });
          }
        });


router.post('/editevent/:eventId', verifyJWT, upload.array('images', 5), async (req, res) => {
          const { eventName, description, status, tags, website, ticket_cost, UserName, Country_id, State_id, City_id, topics, categories, eventDates, imagesToDelete } = req.body;
          const { eventId } = req.params;
      
          try {
              // Znalezienie użytkownika po nazwie
              const foundCredentials = await prisma.credentials.findUnique({
                  where: {
                      login: req.username,
                  },
              });
      
              if (!foundCredentials) {
                  return res.status(404).json({ message: 'Credentials not found' });
              }
      
              // Teraz użyj id z foundCredentials do wyszukania użytkownika
              const foundUser = await prisma.user.findFirst({
                  where: {
                      Credentials_id: foundCredentials.id, // Użyj Credentials_id
                  },
              });
      
              if (!foundUser) {
                  return res.status(404).json({ message: 'User not found' });
              }
      
              // Sprawdzenie, czy event istnieje
              const existingEvent = await prisma.event.findUnique({ where: { id: parseInt(eventId) } });
              if (!existingEvent) {
                  return res.status(404).json({ message: 'Event not found' });
              }
      
              // Sprawdzenie, czy event należy do tego samego użytkownika
              if (existingEvent.User_id !== foundUser.id) {
                  return res.status(403).json({ message: 'You are not authorized to edit this event' });
              }
      
              // Na potrzeby Postmana w trybie form-data, który wysyła tylko dane typu String
              const parsedCountryId = isNaN(parseInt(Country_id)) ? null : parseInt(Country_id);
const parsedStateId = isNaN(parseInt(State_id)) ? null : parseInt(State_id);
const parsedCityId = isNaN(parseInt(City_id)) ? null : parseInt(City_id);

             // Poprawka dla parsedCategories i parsedTopics
const parsedCategories = Array.isArray(categories) ? categories.map(id => parseInt(id.trim(), 10)) : (typeof categories === 'string' ? categories.split(',').map(id => parseInt(id.trim(), 10)) : []);
const parsedTopics = Array.isArray(topics) ? topics.map(id => parseInt(id.trim(), 10)) : (typeof topics === 'string' ? topics.split(',').map(id => parseInt(id.trim(), 10)) : []);

              const parsedEventDates = Array.isArray(eventDates) ? 
    eventDates.map(date => {
        const parsedDate = new Date(date); // Spróbuj przekonwertować datę
        if (isNaN(parsedDate)) {
            console.error(`Invalid date value: ${date}`);
            return null; // Jeśli data jest niepoprawna, zwrócimy null
        }
        return parsedDate.toISOString(); // Konwertujemy poprawną datę na ISO
    }).filter(date => date !== null) : []; // Usuwamy null (niepoprawne daty)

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
                      City_id: parsedCityId
                  }
              });
      
              // Aktualizacja kategorii
              if (parsedCategories && parsedCategories.length > 0) {
                  await prisma.event_category.deleteMany({ where: { Event_id: parseInt(eventId) } });
      
                  const categoryPromises = parsedCategories.map(async (categoryId) => {
                      await prisma.event_category.create({
                          data: { Event_id: parseInt(eventId), Category_id: categoryId }
                      });
                  });
                  await Promise.allSettled(categoryPromises);
              }
      
              // Aktualizacja tematów
              if (parsedTopics && parsedTopics.length > 0) {
                  await prisma.event_topic.deleteMany({ where: { Event_id: parseInt(eventId) } });
      
                  const topicPromises = parsedTopics.map(async (topicId) => {
                      await prisma.event_topic.create({
                          data: { Event_id: parseInt(eventId), Topic_id: topicId }
                      });
                  });
                  await Promise.allSettled(topicPromises);
              }
      
              // Aktualizacja dat wydarzenia
              if (parsedEventDates && parsedEventDates.length > 0) {
                  await prisma.event_date.deleteMany({ where: { Event_id: parseInt(eventId) } });
      
                  const datePromises = parsedEventDates.map(async (date) => {
                      await prisma.event_date.create({
                          data: { date: new Date(date), Event_id: parseInt(eventId) }
                      });
                  });
                  await Promise.allSettled(datePromises);
              }
      
              // Usunięcie wybranych zdjęć
              if (imagesToDelete && imagesToDelete.length > 0) {
                  const parsedImagesToDelete = imagesToDelete.split(',').map(imagePath => imagePath.trim());
      
                  const deleteImagePromises = parsedImagesToDelete.map(async (imagePath) => {
                      // Znajdź obraz w bazie danych
                      const imageRecord = await prisma.event_image.findFirst({
                          where: { image_path: imagePath, Event_id: parseInt(eventId) }
                      });
      
                      if (imageRecord) {
                          // Usuń obraz z bazy danych
                          await prisma.event_image.delete({ where: { id: imageRecord.id } });
      
                          // Usuń plik z serwera
                          const filePath = path.join(__dirname, '..', 'public', imageRecord.image_path);
                          if (fs.existsSync(filePath)) {
                              fs.unlinkSync(filePath); // Usuń plik z serwera
                          }
                      }
                  });
      
                  await Promise.allSettled(deleteImagePromises);
              }
      
              // Dodanie nowych zdjęć
              if (req.files && req.files.length > 0) {
                  const imagePromises = req.files.map((file) => {
                      return prisma.event_image.create({
                          data: {
                              image_path: `/uploads/images/${file.filename}`,
                              Event_id: parseInt(eventId)
                          }
                      });
                  });
                  await Promise.allSettled(imagePromises);
              }
      
              res.status(200).json({ message: 'Event updated successfully', event: updatedEvent });
          } catch (err) {
              console.error('Error updating event:', err);
              res.status(500).json({ message: 'Server error', error: err });
          }
      });



router.get('/editevent/:eventId', async (req, res) => {
      const { eventId } = req.params;
      const parsedEventId = parseInt(eventId, 10);
      console.log('Received eventId:', eventId);  // Logowanie eventId
      console.log('Parsed eventId:', parsedEventId);  // Logowanie parsedEventId
  
      if (isNaN(parsedEventId)) {
          return res.status(400).json({ message: 'Invalid eventId' });  // Błąd, jeśli niepoprawne
      }
  
      try {
          const event = await prisma.event.findUnique({
              where: { id: parsedEventId },
              include: {
                  event_category: true,
                  event_topic: true,
                  event_date: true,
                  event_image: true,
                  city: true,
                  country: true,
                  state: true,
                  user: true,
              }
          });
  
          if (!event) {
              return res.status(404).json({ message: 'Event not found' });
          }
  
          res.status(200).json(event);
  
      } catch (err) {
          console.error('Error fetching event:', err);
          res.status(500).json({ message: 'Server error', error: err });
      }
  });
  
  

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

    // Formatowanie danych, aby kategorie i tematy były w prostszej strukturze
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
router.get('/reports', async (req, res) => {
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