const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

const handleRefreshToken = async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.jwt) {
        console.log('No jwt cookie found');
    return res.sendStatus(401);
    }// brak autoryzacji, unauthorized
    const refreshToken = cookies.jwt; //pobieramy token z ciasteczek
    console.log('Received refresh token:', refreshToken);
    try {
        // Znalezienie użytkownika na podstawie refreshToken
        const foundCredentials = await prisma.credentials.findFirst({
            where: {
                refreshToken: refreshToken
            },
            include: {
                user: true // Pobieramy również dane z powiązanej tabeli user
            }
        });

        if (!foundCredentials) return res.sendStatus(403); // Forbidden
        console.log(`znaleziono uzytkownika z refreshTokenem`);
    
        // Weryfikacja JWT
        jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
            (err, decoded) => {
                if (err || foundCredentials.login !== decoded.username) {
                    return res.sendStatus(403); // Forbidden
                }

                // Pobieranie roli użytkownika z powiązanej tabeli user
                const userRole = foundCredentials.user?.admin ? "admin" : "user"; 
                console.log(`Decoded refresh token for user: ${decoded.username}, role: ${userRole}`);

                // generowanie nowego access tokena
                const accessToken = jwt.sign(
                    { 
                        "UserInfo": {   //zmiana wymagana w dwoch miejscach!
                           "username": decoded.username,
                           "role": userRole
                        }
                    },
                    process.env.ACCESS_TOKEN_SECRET,
                    { expiresIn: '30s' } // 
                );
                console.log(`new accessToken ${accessToken}`);
                res.json({ accessToken });
            }
        );
        
    } catch (error) {
        console.log("Blad w refreshu!");
        res.status(500).json({ 'błąd po refreshu !!!! message': error.message });
    }
};

module.exports = { handleRefreshToken };
