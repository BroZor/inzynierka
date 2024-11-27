const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client'); //musi się podłączyć do naszego schematu
const prisma = new PrismaClient(); //instancja prismy na to działanie. Tworzy połączenie z bazą

const handleLogin = async (req, res) => {
    const { user, pwd } = req.body;
    if (!user || !pwd) return res.status(400).json({ 'message': 'Username and password are required.' });

    try {
        const foundCredentials = await prisma.credentials.findFirst({
            where: {
                OR: [
                    { login: user }, // użytkownik loguje się loginem lub
                    { email: user } // mailem
                ]
            },
            select: {
                id: true ,// pobierz tylko id credentials
                password: true,
                login:true
            }
        });
    
        if (!foundCredentials) {
            return res.status(401).json({ message: 'Login or Username not found.' }); 
        }
    
        const credentialsId = foundCredentials.id;
        const foundUser = await prisma.user.findFirst({
            where: {
                Credentials_id: credentialsId // wyszukaj użytkownika po credentialsId
            },
            select: {
                admin: true, // pobierz pole admin
                status:true,
                id:true
            }
        });
        
        const role = foundUser && foundUser.admin ? "admin" : "user";
        console.log(`Oto rola: ${role}`);
        // check password

        const match = await bcrypt.compare(pwd, foundCredentials.password);

        if (foundUser.status === "deactivated") 
            {return res.status(403).json({ message: 'This account has been deactivated' }); }
        if (foundUser.status === "blocked") 
            {return res.status(403).json({ message: 'This account has been blocked. Please contact support' }); }
        
        if (match) {
            console.log("hasla takie same");
            //start JWT utworzenie Json Web Token na backendzie
            const accessToken = jwt.sign( //wziecie 
                {
                    "UserInfo": {
                        "username": foundCredentials.login,
                        "role": role
                    }
                },
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: '30s' }
            );
            const refreshToken = jwt.sign( //czas zalogowania
                { "username": foundCredentials.login}, //username w tokenie to login z credentials
                process.env.REFRESH_TOKEN_SECRET,
                { expiresIn: '5d' }
            );
            try {
                await prisma.credentials.update({
                    where: { id: foundCredentials.id }, // Używamy ID do zlokalizowania rekordu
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
          console.log(`User ${foundCredentials.login} jest zalogowany. Rola: ${foundUser.admin ? "admin" : "user" }`)
       
          res.json({ accessToken });
          
            
        } else {
            return res.status(401).json({ message: 'Incorrect password' }); 
        }
    } catch (error) {
        res.status(500).json({ 'message': error.message });
    }
}

module.exports = { handleLogin };
