const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');

const handleRegister = async (req, res) => {
  const { firstname, surname, login, password, email, name, birthdate, Country_id, City_id, State_id } = req.body;
  
  if (!firstname || !surname || !login || !password || !email || !name || !birthdate) {
    return res.status(400).send('Missing required fields!');
  }

  try {
    const existingLogin = await prisma.credentials.findUnique({ where: { login } });
    if (existingLogin) {
      return res.status(400).send('Login already exists!');
    }

    const existingEmail = await prisma.credentials.findUnique({ where: { email } });
    if (existingEmail) {
      return res.status(400).send('Email already exists!');
    }

    const existingName = await prisma.user.findUnique({ where: { name } });
    if (existingName) {
      return res.status(400).send('User Name already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const currentDate = new Date();
    const formattedDate = currentDate.toISOString().slice(0, 19) + "Z";
    const birth = new Date(birthdate);

    const newCredentials = await prisma.credentials.create({
      data: {
        login,
        password: hashedPassword,
        email
      },
    });

    const userData = {
      name,
      status: "active",
      credentials: {
        connect: { id: newCredentials.id }
      },
      admin: 0,
      firstname,
      surname,
      birthdate: birth,
      created_at: formattedDate,
      status_changed_at: formattedDate,
      picture: '/profile-picture-2.png'
    };

    if (City_id) {
      userData.city = { connect: { id: parseInt(City_id, 10) } };
    }

    if (State_id) {
      userData.state = { connect: { id: parseInt(State_id, 10) } };
    }

    if (Country_id) {
      userData.country = { connect: { id: parseInt(Country_id, 10) } };
    }

    const newUser = await prisma.user.create({ data: userData });

    return res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    console.error('Error during registration:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {handleRegister};