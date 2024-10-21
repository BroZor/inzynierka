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
            },
            include: { // pobieramy dane z tabeli User powiazanego z credentials
                user: true
            }
        });
        if (!foundUser) return res.sendStatus(400); //Unauthorized 

        // check password
        const match = await bcrypt.compare(pwd, foundUser.password);
        
        if (match) {
            console.log("hasla takie same");
            //start JWT utworzenie Json Web Token na backendzie
            const accessToken = jwt.sign( //wziecie 
                {
                    "UserInfo": {
                        "username": foundUser.login,
                        "role": foundUser.user.admin ? "admin" : "user" 
                    }
                },
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: '30s' }
            );
            const refreshToken = jwt.sign( //czas zalogowania
                { "username": foundUser.login }, //username w tokenie to login z credentials
                process.env.REFRESH_TOKEN_SECRET,
                { expiresIn: '5d' }
            );
            try {
                await prisma.credentials.update({
                    where: { id: foundUser.id }, // Używamy ID do zlokalizowania rekordu
                    data: { refreshToken: refreshToken } // Tylko refreshToken
                });
            } catch (dbError) {
                console.error('Database update error:', dbError.message);
                return res.status(500).json({ 'message': 'Database update error.' });
            }

        

          // Set refreshToken as cookie
          res.cookie('jwt', refreshToken, { 
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: 'None', 
            maxAge: 60 * 1000 * 60 *24 * 5// 5 dni (1000 bo milisekundy)
        });
        
          // Send access token
          console.log('Sending response: after Login:', { accessToken });
          res.json({ accessToken });
          
          console.log(`User ${foundUser.login} jest zalogowany. Rola: ${foundUser.user.admin ? "admin" : "user" }`)
            
        } else {
            res.sendStatus(403);
        }
    } catch (error) {
        res.status(500).json({ 'message': error.message });
    }
}

module.exports = { handleLogin };
