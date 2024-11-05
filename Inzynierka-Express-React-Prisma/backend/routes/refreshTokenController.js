const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

const handleRefreshToken = async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.jwt) {
        console.log('No jwt cookie found');
        return res.sendStatus(401); // Unauthorized
    }
    
    const refreshToken = cookies.jwt;
    console.log('Received refresh token:', refreshToken);

    try {
        // 1. Znalezienie `credentials` na podstawie `refreshToken`
        const foundCredentials = await prisma.credentials.findFirst({
            where: { refreshToken: refreshToken },
            select: { id: true, login: true } // pobierz tylko ID i login z credentials
        });

        if (!foundCredentials) {
            console.log("No user found for this refresh token");
            return res.sendStatus(403); // Forbidden
        }
        
        console.log(`User with refreshToken found: ${foundCredentials.login}`);

        // 2. Weryfikacja JWT
        jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
            async (err, decoded) => {
                if (err || foundCredentials.login !== decoded.username) {
                    return res.sendStatus(403); // Forbidden
                }

                // 3. Pobranie użytkownika na podstawie ID credentials
                const foundUser = await prisma.user.findFirst({
                    where: {Credentials_id: foundCredentials.id },
                    select: { admin: true } // pobieramy pole admin
                });

                if (!foundUser) {
                    console.log("User not found in User table");
                    return res.sendStatus(403);
                }

                // Ustalanie roli użytkownika na podstawie pola admin
                const userRole = foundUser.admin ? "admin" : "user";
                console.log(`Decoded refresh token for user: ${decoded.username}, role: ${userRole}`);

                // Generowanie nowego access tokena
                const accessToken = jwt.sign(
                    { 
                        "UserInfo": {   
                           "username": decoded.username,
                           "role": userRole
                        }
                    },
                    process.env.ACCESS_TOKEN_SECRET,
                    { expiresIn: '30s' }
                );

                console.log(`New accessToken generated: ${accessToken}`);
                res.json({ accessToken });
            }
        );
        
    } catch (error) {
        console.log("Error during refresh token handling:", error.message);
        res.status(500).json({ message: 'Error during refresh token handling' });
    }
};

module.exports = { handleRefreshToken };
