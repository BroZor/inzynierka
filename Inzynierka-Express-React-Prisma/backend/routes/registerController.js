const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');
const handleRegister = async (req, res) => {
        const {login,password,email,name,firstname,surname,birthdate,Country_id: country,City_id: city,State_id: state} = req.body;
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
          
          const existingName = await prisma.user.findUnique({where: {name}});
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
    
          
          const userData = {
            name,
            status: "active",
            credentials: {
              connect: {
                id: newCredentials.id
              }
            },
            admin: 0,
            firstname,
            surname,
            birthdate: birth,
            created_at: date,
            status_changed_at: date
          };
      
          if (city) {
            userData.city = {
              connect: {
                id: city
              }
            };
          }
      
          if (state) {
            userData.state = {
              connect: {
                id: state
              }
            };
          }
      
          if (country) {
            userData.country = {
              connect: {
                id: country
              }
            };
          }
      
          const newUser = await prisma.user.create({
            data: userData,
          });
            console.log("Utworzono uzytkownika")
          res.status(201).json({ /* username: newUser.username */ });
        } catch (err) {
          console.error('Error during registration:', err);
          res.status(500).json({ message: 'Server error' });
        }
    
    }
    

module.exports = {handleRegister};