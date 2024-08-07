const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client'); //musi się podłączyć do naszego schematu
const prisma = new PrismaClient(); //instancja prismy na to działanie. Tworzy połączenie z bazą

const handleLogin = async (req, res) => {
    const { user, pwd } = req.body;
    if (!user || !pwd) return res.status(400).json({ 'message': 'Username and password are required.' });

    try {
        const foundUser = await prisma.credentials.findFirst({
            where: {
                OR: [
                    { login: user }, //uzytkownik loguje sie loginem lub
                    { email: user } //mailem
                ]
            }
        });
        if (!foundUser) return res.sendStatus(400); //Unauthorized 

        // check password
        const match = await bcrypt.compare(pwd, foundUser.password);
        if (match) {
            
            //start JWT utworzenie Json Web Token na backendzie
            const accessToken = jwt.sign(
                {
                    "UserInfo": {
                        "username": foundUser.login,
                    }
                },
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: '10s' }
            );
            const refreshToken = jwt.sign(
                { "username": foundUser.login },
                process.env.REFRESH_TOKEN_SECRET,
                { expiresIn: '3d' }
            );

            // Saving refreshToken with current user
            await prisma.credentials.update({
                where: {
                    login: foundUser.login
                },
                data: {
                    refreshToken: refreshToken
                }
            });

            // Creates Secure Cookie with refresh token
            res.cookie('jwt', refreshToken, { httpOnly: true, secure: true, sameSite: 'None', maxAge: 24 * 60 * 60 * 1000 });

            // Send access token to user
            res.json({ accessToken });
            //end JWT 
            
           res.sendStatus(200);
            console.log(`User zalogowany`)
        } else {
            res.sendStatus(403);
        }
    } catch (error) {
        res.status(500).json({ 'message': error.message });
    }
}

module.exports = { handleLogin };
