const express = require('express');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();
const router = express.Router();
const bcrypt = require('bcrypt');
const { handleLogin } = require('./authController');
const { handleRefreshToken } = require('./refreshTokenController');
const {handleLogout} = require('./logoutController');
const {returnProfileInfo} = require ('./profileController');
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

router.get('/event/filter',async(req,res)=>{
  try{
    const {search,tags,ticket_cost,country,state,city,category,topic} = req.body;
    console.log(req.body);
    console.log(search);
    console.log(tags);
    console.log(ticket_cost);
    console.log(country);
    console.log(state);
    console.log(city)

    // DO DOKONCZENIA, MÓZG NIE MÓZGUJE
    /*
    //tworzymy array ktory przechowuje wszystkie id ktore sa do rozpatrzenia, dla category i topic
    let categories_event_ids = []
    let category_events = []
    let topic_events = []
    //jesli beda kategorie, to wyszukujemy eventy z Event_id tylko tych wyszukanych w kategoriach
    if(category !=""){
      category_events = await prisma.event_category.findMany({
        where:{
          Category_id: category
        }
      })
      category_events.forEach(element=>{
        categories_event_ids.push({
          Event_id:element.Event_id
        })
      })
    }
    //jesli bedą topiki, to jescze bardziej uszczuplamy naszą pule
    if(topic != ""){
      topic_events = await prisma.event_topic.findMany({
        where:{
          Topic_id: topic,
          OR: categories_event_ids
        }
      })
    }
    */

    //tworzymy array ktory przechowuje wszystkie tagi do wypatrywania eventow
    tags_condition = [];
    //tworzymy liste elementow z tags
    all_tags = tags.split(",")
    all_tags.forEach(element => {
      //z kazdego elementu tags, tworzymy warunek dla prismy, po czym dodajemy go do listy warunków
      tags_condition.push({
        tags: {contains: element}
      })
    });
    console.log(tags_condition)

    //prisma domyślnie wstawia AND między warunkami w Where.
    const filtered_events = await prisma.event.findMany({where: {
      name: {
        contains: search || undefined
      },
      //sprawdzamy czy którykolwiek z warunków z listy sie sprawdza
      OR: tags_condition,
      status: "zatwierdzone",
      ticket_cost: {
        lte: ticket_cost
      },
      Country_id: Number(country) || undefined,
      State_id: Number(state) || undefined,
      City_id: Number(city) || undefined,
    }})

    res.status(200).json(filtered_events);  
  }catch(error){
    console.log(error)
    res.status(500).json({error: "Something went Wrong !!!!"});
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
          
          
          console.log("znaleziono uzytkownika ",foundUser);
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
              const parsedCountryId = parseInt(Country_id, 10);
              const parsedStateId = parseInt(State_id, 10);
              const parsedCityId = parseInt(City_id, 10);
              const parsedCategories = categories ? categories.split(',').map(id => parseInt(id.trim(), 10)) : [];
              const parsedTopics = topics ? topics.split(',').map(id => parseInt(id.trim(), 10)) : [];
              const parsedEventDates = eventDates ? eventDates.split(',').map(date => new Date(date.trim())) : [];
      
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
              const parsedCountryId = parseInt(Country_id, 10);
              const parsedStateId = parseInt(State_id, 10);
              const parsedCityId = parseInt(City_id, 10);
              const parsedCategories = categories ? categories.split(',').map(id => parseInt(id.trim(), 10)) : [];
              const parsedTopics = topics ? topics.split(',').map(id => parseInt(id.trim(), 10)) : [];
              const parsedEventDates = eventDates ? eventDates.split(',').map(date => new Date(date.trim())) : [];
      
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
            const parsedCountryId = parseInt(Country_id, 10);
            const parsedStateId = parseInt(State_id, 10);
            const parsedCityId = parseInt(City_id, 10);
            const parsedCategories = categories ? categories.split(',').map(id => parseInt(id.trim(), 10)) : [];
            const parsedTopics = topics ? topics.split(',').map(id => parseInt(id.trim(), 10)) : [];
            const parsedEventDates = eventDates ? eventDates.split(',').map(date => new Date(date.trim())) : [];
    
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