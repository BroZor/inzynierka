const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyJWT = (req,res,next) => {
    const authHeader = req.headers['authorization'];
    if(!authHeader) return res.sendStatus(401);
    
    const token = authHeader.split(' ')[1];
    jwt.verify( //czy token, którym chcemy się skomunikować jest poprawny(na bazie naszego klucza)
        token,
        process.env.ACCESS_TOKEN_SECRET,
        (err,decoded) => { //zwaracamy możliwe errory i zdekodowany token
            if(err) return res.sendStatus(403); //forbidden, invalid token
            req.user = decoded.username; //jesli token jest spoko, to pobieramy username z niego czyli nasz login
            next();

        }
    );
}
module.exports = verifyJWT;