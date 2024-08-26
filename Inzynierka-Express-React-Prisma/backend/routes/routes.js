const express = require('express');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const router = express.Router();
const bcrypt = require('bcrypt');

router.get('/users', async (req, res) => {
    try {
      const users = await prisma.user.findMany();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Could not fetch users' });
    }
  });

router.get('/countries',async(req,res)=>{
  try{
    const countries = await prisma.country.findMany({select: {name:true}});
    res.json(countries);
  }catch(error){
    res.status(500).json({error: "Could not fetch countries"});
  }
});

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

router.get('/states',async(req,res)=>{
  try{
    const country = Number(req.query.country);
    console.log(country);
  
    const states = await prisma.state.findMany({where: {Country_id: country}},{select: {name:true}});
    console.log(states)
    res.json(states);
  }catch(error){
    console.log(error)
    res.status(500).json({error: "Could not fetch States"});
  }
});

router.get('/cities',async(req,res)=>{
  try{
    const state = Number(req.query.state);
    console.log(state);
  
    const cities = await prisma.city.findMany({where: {State_id: state}},{select: {name:true}});
    console.log(cities)
    res.json(cities);
  }catch(error){
    console.log(error)
    res.status(500).json({error: "Could not fetch Cities"});
  }
});

router.post('/register', async (req, res) => {
    const {login,password,email,name,firstname,surname,birthdate,Country_id,City_id,State_id} = req.body;
    console.log(req.body);
    console.log(login);
  
    try {

      const existingLogin = await prisma.credentials.findUnique({ where: { login } });
      if (existingLogin) {
        return res.status(400).send('Login already exists!');
      }
  

      const existingEmail = await prisma.credentials.findUnique({ where: { email } });
      if (existingEmail) {
        return res.status(400).send('Email already exists!');
      }
      
      const existingName = await prisma.credentials.findUnique({where: {name}});
      if(existingName){
        return res.status(400).send('User Name already exists')
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const date = new Date().toISOString().slice(0, 19)+"Z";
      console.log(date);
      let birth = new Date(birthdate)
      console.log(birth)

      const newCredentials = await prisma.credentials.create({
        data: {
            login,
            password: hashedPassword,
            email
          },
      })

      const newUser = await prisma.user.create({
        data: {
            name,
            status : "active",
            credentials:{
               connect:{
                id:newCredentials.id
               } 
            },
            admin: 0,
            firstname,
            surname,
            birthdate,
            city: {
              connect: {
                id: City_id
              }
            },
            state: {
              connect: {
                id: State_id
              }
            },
            country: {
              connect: {
                id: Country_id
              }
            },
            created_at: date,
            status_changed_at: date
        },
      });
  
      res.status(201).json({/* username: newUser.username */});
    } catch (err) {
      console.error('Error during registration:', err);
      res.status(500).json({ message: 'Server error' });
    }
      
  });


  module.exports = router;