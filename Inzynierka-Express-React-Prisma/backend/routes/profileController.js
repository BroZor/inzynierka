const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
require('dotenv').config();

const returnProfileInfo = async (req, res) => {
    try {
        const foundCredentials = await prisma.credentials.findUnique({
            where: {
                login: req.username, 
            },
        });
        if (!foundCredentials) {
            return res.status(404).json({ message: 'Credentials not found' });
        }
        const foundUser = await prisma.user.findFirst({
            where: {
                Credentials_id: foundCredentials.id,
            },
        });
        if (!foundUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        let country_name = null;
        let city_name = null;
        let state_name = null;

        if (foundUser.Country_id) {
            const country = await prisma.country.findFirst({
                where: {
                    id: foundUser.Country_id,
                },
            });
            if (country) country_name = country.name; 
        }
        if (foundUser.City_id) {
            const city = await prisma.city.findFirst({
                where: {
                    id: foundUser.City_id,
                },
            });
            if (city) city_name = city.name; 
        }
        if (foundUser.State_id) {
            const state = await prisma.state.findFirst({
                where: {
                    id: foundUser.State_id,
                },
            });
            if (state) state_name = state.name; 
        }
        const formatDate = (date) => {
            const d = new Date(date);
            const year = d.getFullYear();
            const month = ('0' + (d.getMonth() + 1)).slice(-2); 
            const day = ('0' + d.getDate()).slice(-2);
            return `${year}-${month}-${day}`;
        };

        const formattedBirthdate = foundUser.birthdate ? formatDate(foundUser.birthdate) : null;

        return res.status(200).json({
            //Model credentials
            login: foundCredentials.login,
            email: foundCredentials.email,
            //Model user
            name: foundUser.name,
            firstname: foundUser.firstname,
            surname: foundUser.surname,
            birthdate: formattedBirthdate,
            country_name: country_name || null,
            state_name: state_name || null,
            city_name: city_name || null,
            countryId : foundUser.Country_id,
            cityId : foundUser.City_id,
            stateId : foundUser.State_id,
            picture : foundUser.picture
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};


const updateProfileInfo = async (req, res) => {
    try {
        const { firstname, surname, birthdate, countryId, stateId, cityId,picture } = req.body;
        const formattedBirthdate = birthdate ? new Date(birthdate).toISOString() : null;
         const foundCredentials = await prisma.credentials.findFirst({
              where: {login: req.username,},
          }); 
          if (!foundCredentials) {return res.status(404).json(
            { message: 'Credentials not found' });}
          const foundUser = await prisma.user.findFirst({
            where: {Credentials_id: foundCredentials.id, },
        });
          if (!foundUser) {return res.status(404).json({ message: 'User not found' });}
        const parsedCountryId = parseInt(countryId);
        const parsedCityId = parseInt(cityId);
        const parsedStateId = parseInt(stateId);
        const updatedUser = await prisma.user.update({
            where: {
                  id: foundUser.id
              },
            data: {
                firstname,
                surname,
                birthdate:formattedBirthdate,
                Country_id: parsedCountryId || null,
                State_id: parsedStateId || null,
                City_id: parsedCityId || null,
                picture:picture || null
            },
        });

        return res.status(200).json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};
const updatePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const foundCredentials = await prisma.credentials.findFirst({
            where: { login: req.username },
        });
        if (!foundCredentials) {
            return res.status(404).json({ message: 'Credentials not found' });
        }
        const passwordMatch = await bcrypt.compare(oldPassword, foundCredentials.password);
        if (!passwordMatch) {
            return res.status(403).json({ message: 'Old password is incorrect' });
        }
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        const updatedCredentials = await prisma.credentials.update({
            where: { id: foundCredentials.id },
            data: { password: hashedNewPassword },
        });
        return res.status(200).json({
            message: 'Password updated successfully',
        });
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

const deactivateAccount = async (req, res) => {
    try {
        const foundCredentials = await prisma.credentials.findFirst({
            where: { login: req.username },
        });
        if (!foundCredentials) {
            return res.status(404).json({ message: 'Credentials not found' });
        }
        const foundUser = await prisma.user.findFirst({
            where: {Credentials_id: foundCredentials.id, },
        });
          if (!foundUser) {return res.status(404).json({ message: 'User not found' });}

        const updatedUser = await prisma.user.update({
            where: { id: foundUser.id },
            data: { status: "DEACTIVATED" },
        });
        return res.status(200).json({
            message: 'Account has been deactivated',
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

const TOKEN_EXPIRATION = '1h';
//forgot and reset password

//which email will send reset links. 
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
  });

const forgotPassword = async (req, res) => {
    const { email } = req.body;
    const foundCredentials = await prisma.credentials.findFirst({
        where: { 
                email: email
        },
        select: {
            id: true
        }
    });

  
    if (!foundCredentials) {
      return res.status(404).json({ message: 'User not found' });
    }
  
    const resetToken = jwt.sign({ credentialsId: foundCredentials.id }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRATION });
  
    const resetLink = `http://localhost:5173/reset-password/${resetToken}`;
  //settings of sent email with reset link
 /*   await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: foundCredentials.email,
      subject: 'Reset Password - Happening Platform',
      text: `Click on the link to reset your password: ${resetLink}`,
    });*/
    console.log(`Reset Token: ${resetToken}`);
    console.log(`Reset Link: ${resetLink}`);
  
    res.json({ message: 'Password reset link has been sent to your email' });
  };

//check if jwt valid and set new password from body
const resetPassword = async (req, res) => {
    const { token } = req.params; 
    const { password } = req.body; 
  
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const credentialsId = decoded.credentialsId;
  
      const foundCredentials = await prisma.credentials.findUnique({
        where: { id: credentialsId },
      });
  
      if (!foundCredentials) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      const hashedPassword = await bcrypt.hash(password, 10);
  
      await prisma.credentials.update({
        where: { id: credentialsId },
        data: { password: hashedPassword },
      });
  
      res.json({ message: 'Password has been reset successfully' });
    } catch (err) {
      res.status(400).json({ message: 'Invalid or expired token' });
    }
  };

module.exports = { returnProfileInfo, updateProfileInfo, updatePassword,deactivateAccount,resetPassword, forgotPassword};
