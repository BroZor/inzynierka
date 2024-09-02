const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client'); //musi się podłączyć do naszego schematu
const prisma = new PrismaClient(); //instancja prismy na to działanie. Tworzy połączenie z bazą

const handleProfileInfo = async (req, res) => {
    const { user, pwd } = req.body;

    try{
        await prisma.credentials.findFirst({
            where:{
                credentials:{
                    login:user
                }
            },
            include: {
                credentials: true // Pobieramy również dane logowania
            }
        });
    } catch (err) {
        console.error(err);
        res.sendStatus(500); // W przypadku błędu serwera zwróć status 500
    }
   
};

module.exports = { handleProfileInfo };
