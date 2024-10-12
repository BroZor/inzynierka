const jwt = require('jsonwebtoken');
require('dotenv').config();

//weryfikacja poprawności tokenu accesstoken oraz zwrocenie kto wysyła ten token (username czyli login z credentials.)
const verifyJWT = (req,res,next) => {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader?.startsWith('Bearer ')) return res.sendStatus(401);
    
    const token = authHeader.split(' ')[1];
    jwt.verify( //czy token, którym chcemy się skomunikować jest poprawny(na bazie naszego klucza)
        token,
        process.env.ACCESS_TOKEN_SECRET,
        (err,decoded) => { //zwaracamy możliwe errory i zdekodowany token. funkcja typu callback
            if(err) return res.sendStatus(403); //forbidden, invalid token
   
            req.username = decoded.UserInfo.username; //jesli token jest spoko, to ustawiamy req.login jako decoded.username
            req.role = decoded.UserInfo.role; 
            console.log('Decoded JWT:', decoded);
            console.log(`accessToken należy do usera: ${req.username}`);
            next();
        }
    );
}
module.exports = verifyJWT;