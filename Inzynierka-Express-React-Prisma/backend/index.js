// index.js
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const router = require('./routes/routes.js');
const path = require('path');
const { handleRefreshToken } = require('./routes/refreshTokenController.js');
const PORT = process.env.PORT || 3000;
const ORIGIN = process.env.ORIGIN;
const app = express();

const allowedOrigins = [`${ORIGIN}`,'http://localhost:5174','http://localhost:5174'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));


app.use(cookieParser());
app.use(express.json());

app.use('/uploads/images', express.static(path.join(__dirname, 'uploads', 'images')));

app.use('/', router);



app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
