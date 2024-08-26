const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const handleLogout = async (req, res) => {  // Dodano 'async' przed funkcją
    // na frontendzie należy zareagować i usunąć refreshToken z ciasteczek

    const cookies = req.cookies; // pobieramy jwt (refreshToken)
    if (!cookies?.jwt) return res.sendStatus(204); // jeśli nie ma jwt to znaczy, że użytkownik jest wylogowany.

    const refreshToken = cookies.jwt; // jeśli jest to pobieramy jwt
    try {
        // Szukamy użytkownika z refreshTokenem (użytkownika, który chce się wylogować)
        const foundUser = await prisma.user.findFirst({
            where: {
                credentials: {
                    refreshToken: refreshToken // identyfikacja użytkownika na bazie tokenu refresh
                }
            },
            include: {
                credentials: true // Pobieramy również dane logowania
            }
        });

        if (!foundUser) {
            // nie ma takiego użytkownika z takim refreshToken, to należy go wyczyścić z cookies

            //jesli blad to dodać "secure:true"
            res.clearCookie('jwt', { httpOnly: true, sameSite:'None', maxAge:  60 * 1000 * 60 *24 * 5 }); // załączamy opcje cookie, maxAge, expiration  nie wymagane
            return res.sendStatus(204);
        }else{
            console.log(`Znaleziono użytkownika ${foundUser.credentials.login}`);
        }

        // jeśli istnieje taki użytkownik z refreshTokenem, usunięcie refreshTokena w bazie danych == wylogowanie użytkownika
        await prisma.credentials.update({
            where: {
                id: foundUser.credentials.id
            },
            data: { // dane do zmiany
                refreshToken: null
            }
        });

        //jesli uzyjemy https to musimy dodać secure: true
        res.clearCookie('jwt', { httpOnly: true, maxAge:  60 * 1000 * 60 *24 * 5 }); // Wyczyść cookie
        res.sendStatus(204); // Zwrot statusu 204 (No Content to send back) jako odpowiedź

    } catch (err) {
        console.error(err);
        res.sendStatus(500); // W przypadku błędu serwera zwróć status 500
    }
};

module.exports = { handleLogout };
