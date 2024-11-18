const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');
const handleRegister = async (req, res) => {
        const {firstname,surname,login,password,email,name,birthdate,Country_id,City_id,State_id} = req.body;
        console.log(req.body);
        console.log(login);
        if((!firstname || !surname || !login || !password || !email || !name || !birthdate )){
          return res.status(400).send('Missing required fields!');
        }
        try {
          console.log('dotarlem tutuaj')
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
            status_changed_at: date,
            picture:'/profile-picture-2.png'
          };
      
          if (City_id) {
            userData.city = {
              connect: {
                id: parseInt(City_id)
              }
            };
          }
      
          if (State_id) {
            userData.state = {
              connect: {
                id: parseInt(State_id)
              }
            };
          }
      
          if (Country_id) {
            userData.country = {
              connect: {
                id: parseInt(Country_id)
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