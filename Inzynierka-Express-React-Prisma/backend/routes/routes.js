const express = require('express');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const router = express.Router();
const bcrypt = require('bcrypt');
const { handleLogin } = require('./authController');
const { handleRefreshToken } = require('./refreshTokenController');
const {handleLogout} = require('./logoutController');
const {handleRegister} = require ('./registerController');
const verifyJWT = require('../middleware/verifyJWT');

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
router.post('/addevent', async (req, res) => {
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
            eventImages
          } = req.body;
        
          try {
            // Znalezienie użytkownika
            const user = await prisma.user.findUnique({ where: { name: UserName } });
        
            if (!user) {
              return res.status(404).json({ message: 'User not found' });
            }
        
            // Utworzenie eventu
            const newEvent = await prisma.event.create({
              data: {
                name: eventName,
                description,
                status,
                tags,
                website,
                ticket_cost,
                User_id: user.id, // powiązanie z organizatorem wydarzenia
                Country_id,
                State_id,
                City_id,
              },
            });
        
            // Obsługa kategorii
            if (categories && categories.length > 0) {
              const categoryPromises = categories.map(async (categoryId) => {
                try {
                  await prisma.event_category.create({
                    data: {
                      Event_id: newEvent.id,
                      Category_id: categoryId,
                    },
                  });
                } catch (error) {
                  console.error('Error adding category:', error);
                }
              });
              await Promise.allSettled(categoryPromises);
            }
        
            // Obsługa tematów
            if (topics && topics.length > 0) {
              const topicPromises = topics.map(async (topicId) => {
                try {
                  await prisma.event_topic.create({
                    data: {
                      Event_id: newEvent.id,
                      Topic_id: topicId,
                    },
                  });
                } catch (error) {
                  console.error('Error adding topic:', error);
                }
              });
              await Promise.allSettled(topicPromises);
            }
        
            // Obsługa dat wydarzenia
            if (eventDates && eventDates.length > 0) {
              const datePromises = eventDates.map(async (date) => {
                try {
                  await prisma.event_date.create({
                    data: {
                      date: new Date(date),
                      Event_id: newEvent.id,
                    },
                  });
                } catch (error) {
                  console.error('Error adding event date:', error);
                }
              });
              await Promise.allSettled(datePromises);
            }
        
            // Obsługa obrazów wydarzenia (jeśli potrzebne)
            if (eventImages && eventImages.length > 0) {
              const imagePromises = eventImages.map(async (image) => {
                try {
                  await prisma.event_image.create({
                    data: {
                      url: image,
                      Event_id: newEvent.id,
                    },
                  });
                } catch (error) {
                  console.error('Error adding event image:', error);
                }
              });
              await Promise.allSettled(imagePromises);
            }
        
            res.status(201).json({ message: 'Event created successfully', event: newEvent });
          } catch (err) {
            console.error('Error creating event:', err);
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