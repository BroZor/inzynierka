// Najpierw ustalamy mocki
// Mock the PrismaClient
const mockFindUnique = jest.fn();
const mockCreateCredentials = jest.fn();
const mockCreateUser = jest.fn();

// Mockujemy PrismaClient
jest.mock('@prisma/client', () => {
    return {
      PrismaClient: jest.fn().mockImplementation(() => {
        return {
          credentials: {
            findUnique: mockFindUnique,
            create: mockCreateCredentials,
          },
          user: {
            findUnique: mockFindUnique,
            create: mockCreateUser,
          },
        };
      }),
    };
  });

// Importujemy PrismaClient z mockiem
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { handleRegister } = require('../registerController.js');


const prisma = new PrismaClient();
describe('handleRegister', () => {
    let req, res;
  
    const testData = Array(150).fill(null).map((_, index) => ({
      firstname: `John${index}`,
      surname: `Doe${index}`,
      login: `johndoe${index}`,
      password: 'password123',
      email: `johndoe${index}@example.com`,
      name: `john_doe${index}`,
      birthdate: '1990-01-01',
      Country_id: 1,
      City_id: 1,
      State_id: 1,
    }));
  
    beforeEach(() => {
      res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
        json: jest.fn(),
      };
    });
  
    afterEach(() => {
      jest.clearAllMocks();
      jest.restoreAllMocks();
    });
  
    // Wykonanie tych samych testów 10 razy z różnymi danymi
    test.each(testData)('should successfully register user with login %s', async (userData) => {
      req = { body: userData };
  
      mockFindUnique.mockResolvedValueOnce(null); // Login, email, name doesn't exist
  
      mockCreateCredentials.mockResolvedValueOnce({ id: 2 });
      mockCreateUser.mockResolvedValueOnce({ id: 1 });
  
      // Mockowanie bcrypt
      bcrypt.genSalt = jest.fn().mockResolvedValue('salt');
      bcrypt.hash = jest.fn().mockResolvedValue('hashedPassword');
  
      // Mockowanie daty
      const mockDate = new Date('2023-11-18T10:00:00Z');
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate);
  
      // Wywołanie funkcji rejestracji
      await handleRegister(req, res);
  
      // Sprawdzanie, czy poświadczenia zostały stworzone
      expect(mockCreateCredentials).toHaveBeenCalledWith({
        data: {
          login: userData.login,
          password: 'hashedPassword',
          email: userData.email,
        },
      });
  
      // Sprawdzamy wywołanie mockCreateUser z odpowiednimi danymi
      expect(mockCreateUser).toHaveBeenCalledWith(expect.objectContaining({
        data: {
          name: userData.name,
          status: 'active',
          credentials: { connect: { id: 2 } },
          admin: 0,
          firstname: userData.firstname,
          surname: userData.surname,
          birthdate: new Date(userData.birthdate), // Sprawdzamy, że jest to poprawna data
          created_at: expect.any(String), // Akceptujemy dowolny string w formacie ISO
          status_changed_at: expect.any(String), // Akceptujemy dowolny string w formacie ISO
          picture: '/profile-picture-2.png',
          city: { connect: { id: parseInt(userData.City_id) } },
          state: { connect: { id: parseInt(userData.State_id) } },
          country: { connect: { id: parseInt(userData.Country_id) } },
        },
      }));
  
      // Sprawdzamy, czy odpowiedź zawiera status 201
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ message: 'User created successfully' });
    });
  });
  