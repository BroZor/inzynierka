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

router.post('/register', async (req, res) => {
    const {login,password,email} = req.body;
    console.log(req.body);
  
    try {

      const existingLogin = await prisma.credentials.findUnique({ where: { login } });
      if (existingLogin) {
        return res.status(400).send('Login already exists!');
      }
  

      const existingEmail = await prisma.credentials.findUnique({ where: { email } });
      if (existingEmail) {
        return res.status(400).send('Email already exists!');
      }
  

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
  
      const newCredentials = await prisma.credentials.create({
        data: {
            login,
            password: hashedPassword,
            email,
            id:0
          },
      })

    /*  const newUser = await prisma.user.create({
        data: {
            name,
            status : "active",
            credentials:{
               connect:{
                id:newCredentials.id
               } 
            },
            admin: "false",
            firstname,
            surname,
            birthdate,
            City_id:1,
            State_id:1,
            Country_id:1

        },
      });*/
  
      res.status(201).json({/* username: newUser.username */});
    } catch (err) {
      console.error('Error during registration:', err);
      res.status(500).json({ message: 'Server error' });
    }
      
  });


  module.exports = router;