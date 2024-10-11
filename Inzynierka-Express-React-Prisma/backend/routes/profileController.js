const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client'); //musi się podłączyć do naszego schematu
const prisma = new PrismaClient(); //instancja prismy na to działanie. Tworzy połączenie z bazą

const returnProfileInfo = async (req, res) => {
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
      console.log("Moge zwrocic dane profilu!");

      let country_name = null;
      let city_name = null;
      let state_name = null;

      if (foundUser.Country_id != null) {
            const country = await prisma.country.findFirst({
                where: {
                    id: foundUser.Country_id,
                },
            });
            if (country) country_name = country.name; 
        }

        
        if (foundUser.City_id != null) {
            const city = await prisma.city.findFirst({
                where: {
                    id: foundUser.City_id,
                },
            });
            if (city) city_name = city.name; 
        }

       
        if (foundUser.State_id != null) {
            const state = await prisma.state.findFirst({
                where: {
                    id: foundUser.State_id,
                },
            });
            if (state) state_name = state.name; 
        }
      return res.status(200).json({
        //model credentials
        login:foundCredentials.login,
        email:foundCredentials.email,
        //model user
        name:foundUser.name,
        firstname:foundUser.firstname,
        surname:foundUser.surname,
        birthdate:foundUser.birthdate,
        country_name:country_name || null,
        state_name:state_name || null,
        city_name:city_name || null
      })


    }catch (err) {
        console.error(err);
        res.sendStatus(500); // W przypadku błędu serwera zwróć status 500
    }
   
};

module.exports = { returnProfileInfo };
