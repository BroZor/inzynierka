const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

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
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};


const updateProfileInfo = async (req, res) => {
    try {
        const { name, firstname, surname, birthdate, countryId, stateId, cityId } = req.body;
        const formattedBirthdate = birthdate ? new Date(birthdate).toISOString() : null;
         const foundCredentials = await prisma.credentials.findUnique({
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
                name,
                firstname,
                surname,
                birthdate:formattedBirthdate,
                Country_id: parsedCountryId || null,
                State_id: parsedStateId || null,
                City_id: parsedCityId || null,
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
            data: { status: "deactivated" },
        });
        return res.status(200).json({
            message: 'Account has been deactivated',
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};


const resetPassword = async (req,res) =>{
    try {
        
        return res.status(200).json({
            message: 'Password has been changed',
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
}

module.exports = { returnProfileInfo, updateProfileInfo, updatePassword,deactivateAccount,resetPassword};
