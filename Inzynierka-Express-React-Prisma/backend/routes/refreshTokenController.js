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

                //jeśli refreshtoken jest poprawny i zgadza się z danymi zalogowanego użytkownika
                if (err || foundUser.credentials.login !== decoded.username) {// czy refreshToken należy do użytkownika, któremu jest przypisany w bazie danych
                                            //chodzi o to, ze w ciasteczku zakodowane są dane właściciela ciasteczka
                                            //powiedzmy, że nagle pomiesza się baza danych z polami refreshToken.
                                            //to nie skończy się to sytuacją, że wejdę na platformę i znajdę się przez przypadek na czyimś koncie. 
                                            //Bo ciasteczko pomimo, że przypisanie jest do user1, to ma zakodowane w sobie dane user2

                    return res.sendStatus(403); // zakaz dostępu forbidden
                }

                // generowanie nowego access tokena
                const accessToken = jwt.sign(
                    { 
                        "UserInfo": {   //zmiana wymagana w dwoch miejscach!
                            "username": decoded.username,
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
