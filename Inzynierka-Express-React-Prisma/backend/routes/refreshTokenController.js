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
        // szukamy użytkownika z refreshTokenem
        const foundUser = await prisma.user.findFirst({
            where: {
                credentials: {
                    refreshToken: refreshToken //identyfikacja uzytkownika na bazie tokenu refresh
                }
            },
            include: {
                credentials: true // Pobieramy również dane logowania
            }
        });

        if (!foundUser) return res.sendStatus(403); // Zakaz dostępu
        console.log(`znaleziono uzytkownika z refreshTokenem`);
        // Weryfikacja JWT
        jwt.verify( //middleware do zapytan żądań do serwera
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
            (err, decoded) => {
                if (err || foundUser.credentials.login !== decoded.username) {// username z tokenu to jest login z credentials
                    return res.sendStatus(403); // zakaz dostępu forbidden
                }

                // generowanie nowego access tokena
                const accessToken = jwt.sign(
                    { 
                        "username": decoded.username 
                    },
                    process.env.ACCESS_TOKEN_SECRET,
                    { expiresIn: '10s' } // 
                );
                console.log(`new accessToken ${accessToken}`);
                res.json({ accessToken });
            }
        );
    } catch (error) {
        res.status(500).json({ 'message': error.message });
    }
};

module.exports = { handleRefreshToken };
