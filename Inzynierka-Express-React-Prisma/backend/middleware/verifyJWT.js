const jwt = require('jsonwebtoken');
require('dotenv').config();

//weryfikacja poprawności tokenu
const verifyJWT = (req,res,next) => {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader?.startsWith('Bearer ')) return res.sendStatus(401);
    
    const token = authHeader.split(' ')[1];
    jwt.verify( //czy token, którym chcemy się skomunikować jest poprawny(na bazie naszego klucza)
        token,
        process.env.ACCESS_TOKEN_SECRET,
        (err,decoded) => { //zwaracamy możliwe errory i zdekodowany token. funkcja typu callback
            if(err) return res.sendStatus(403); //forbidden, invalid token
            req.user = decoded.username; //jesli token jest spoko, to ustawiamy req.user jako decoded.username
            console.log(`accessToken należy do usera: ${decoded.username}`);
            next();

        }
    );
}
module.exports = verifyJWT;