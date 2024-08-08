const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

const handleRefreshToken = async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.jwt) return res.sendStatus(401); // Brak autoryzacji
    const refreshToken = cookies.jwt;

    try {
        // Szukamy użytkownika z refreshTokenem
        const foundUser = await prisma.user.findFirst({
            where: {
                credentials: {
                    refreshToken: refreshToken
                }
            },
            include: {
                credentials: true // Pobieramy również dane logowania
            }
        });

        if (!foundUser) return res.sendStatus(403); // Zakaz dostępu

        // Weryfikacja JWT
        jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
            (err, decoded) => {
                if (err || foundUser.credentials.login !== decoded.username) {
                    return res.sendStatus(403); // Zakaz dostępu
                }

                // Generowanie nowego access tokena
                const accessToken = jwt.sign(
                    { 
                        "username": decoded.username 
                    },
                    process.env.ACCESS_TOKEN_SECRET,
                    { expiresIn: '30s' } // Możesz dostosować czas ważności tokena
                );

                res.json({ accessToken });
            }
        );
    } catch (error) {
        res.status(500).json({ 'message': error.message });
    }
};

module.exports = { handleRefreshToken };
