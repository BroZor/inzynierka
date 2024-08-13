const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const Logout = (req,res) => {
//na frontendzie nalezy zareagować i usunąć refreshToken z ciasteczek

const cookies = req.cookies //pobieramy jwt (refreshToken)
if(!cookies?.jwt) return res.sendStatus(204); //jesli nie ma jwt to znaczy ze uzytkownik jest wylogowany.
//204, wszystko jest ok, brak contentu aby wysłać w response.

const refreshToken = cookies.jwt; //jeśli jest to pobieramy jwt
try {
    // szukamy użytkownika z refreshTokenem (uzytkownika ktory chce się wylogować)
    const foundUser = prisma.user.findFirst({
        where: {
            credentials: {
                refreshToken: refreshToken //identyfikacja uzytkownika na bazie tokenu refresh
            }
        },
        include: {
            credentials: true // Pobieramy również dane logowania
        }
    });

    if (!foundUser) {
        res.clearCookie('jwt');
    }; // jeśli nie ma takiego użytkownika z takim refreshToken, to należy go wyczyścić z cookies 

    // Weryfikacja JWT
    jwt.verify( //middleware do zapytan żądań do serwera
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
        (err, decoded) => {
            if (err || foundUser.credentials.login !== decoded.username) {// username z tokenu to jest login z credentials
                return res.sendStatus(403); // zakaz dostępu forbidden
            }

        
        //    console.log(`2nd ${accessToken}`);
            res.json({ accessToken });
        }
    );
} catch (error) {
    res.status(500).json({ 'message': error.message });
}


}