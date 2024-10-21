const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const returnProfileInfo = async (req, res) => {
    try {
        // Znalezienie użytkownika po nazwie
        const foundCredentials = await prisma.credentials.findUnique({
            where: {
                login: req.username, // zakładamy, że login jest w req.username
            },
        });

        if (!foundCredentials) {
            return res.status(404).json({ message: 'Credentials not found' });
        }

        // Teraz użyj id z foundCredentials do wyszukania użytkownika
        const foundUser = await prisma.user.findFirst({
            where: {
                Credentials_id: foundCredentials.id,
            },
        });

        if (!foundUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        console.log("Moge zwrocic dane profilu!");

        let country_name = null;
        let city_name = null;
        let state_name = null;

        // Jeśli użytkownik ma przypisane id do kraju, miasta lub stanu, pobierz te dane
        if (foundUser.Country_id != null) {
            const country = await prisma.country.findFirst({
                where: {
                    id: foundUser.Country_id,
                },
            });
            if (country) country_name = country.name;
        }

        if (foundUser.City_id != null) {
            const city = await prisma.city.findFirst({
                where: {
                    id: foundUser.City_id,
                },
            });
            if (city) city_name = city.name;
        }

        if (foundUser.State_id != null) {
            const state = await prisma.state.findFirst({
                where: {
                    id: foundUser.State_id,
                },
            });
            if (state) state_name = state.name;
        }

        return res.status(200).json({
            // Model credentials
            login: foundCredentials.login,
            email: foundCredentials.email,
            // Model user
            name: foundUser.name,
            firstname: foundUser.firstname,
            surname: foundUser.surname,
            birthdate: foundUser.birthdate,
            country_name: country_name || null,
            state_name: state_name || null,
            city_name: city_name || null,
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

// Funkcja do aktualizacji danych profilu
const updateProfileInfo = async (req, res) => {
    try {
        const { email, name, firstname, surname, birthdate, countryId, stateId, cityId } = req.body;
        const login = req.user;
        // Znalezienie użytkownika po loginie
        const foundCredentials = await prisma.credentials.findUnique({
            where: { login: req.username }, // login przekazywany w żądaniu
        });

        if (!foundCredentials) {
            return res.status(404).json({ message: 'Credentials not found' });
        }

        // Sprawdź, czy dane w body są poprawne
        if (!email || !name || !firstname || !surname || !birthdate) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        // Zaktualizuj dane użytkownika
        const updatedUser = await prisma.user.update({
            where: { Credentials_id: foundCredentials.id },
            data: {
                name,
                firstname,
                surname,
                birthdate,
                Country_id: countryId || null,
                State_id: stateId || null,
                City_id: cityId || null,
            },
        });

        // Zaktualizuj dane logowania
        const updatedCredentials = await prisma.credentials.update({
            where: { id: foundCredentials.id },
            data: {
                login,
                email,
            },
        });

        return res.status(200).json({
            message: 'Profile updated successfully',
            user: updatedUser,
            credentials: updatedCredentials,
        });

    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

module.exports = { returnProfileInfo, updateProfileInfo };
