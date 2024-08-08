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