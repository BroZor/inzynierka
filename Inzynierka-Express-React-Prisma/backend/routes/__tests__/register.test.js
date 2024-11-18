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

  beforeEach(() => {
    req = {
      body: {
        firstname: 'John',
        surname: 'Doe',
        login: 'johndoe',
        password: 'password123',
        email: 'johndoe@example.com',
        name: 'john_doe',
        birthdate: '1990-01-01',
        Country_id: 1,
        City_id: 1,
        State_id: 1,
      },
    };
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

  it('should return 400 if any required field is missing', async () => {
    req.body.login = ''; // Missing login
    await handleRegister(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith('Missing required fields!');
  });

  it('should return 400 if login already exists', async () => {
    mockFindUnique.mockResolvedValueOnce({ id: 1 }); // Simulate existing login
    await handleRegister(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith('Login already exists!');
  });

  it('should return 400 if email already exists', async () => {
    mockFindUnique.mockResolvedValueOnce(null); // Login doesn't exist
    mockFindUnique.mockResolvedValueOnce({ id: 1 }); // Email exists
    await handleRegister(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith('Email already exists!');
  });

  it('should return 400 if name already exists', async () => {
    mockFindUnique.mockResolvedValueOnce(null); // Login doesn't exist
    mockFindUnique.mockResolvedValueOnce(null); // Email doesn't exist
    mockFindUnique.mockResolvedValueOnce({ id: 1 }); // Name exists
    await handleRegister(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith('User Name already exists');
  });

  it('should not create a new user if login, email or name already exists', async () => {
    mockFindUnique.mockResolvedValueOnce({ id: 1 });  // Simulate login already exists
    await handleRegister(req, res);

    expect(mockCreateCredentials).not.toHaveBeenCalled();
    expect(mockCreateUser).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith('Login already exists!');
  });

  it('should return 500 if there is a server error', async () => {
    mockFindUnique.mockResolvedValueOnce(null); // Login doesn't exist
    mockFindUnique.mockResolvedValueOnce(null); // Email doesn't exist
    mockFindUnique.mockResolvedValueOnce(null); // Name doesn't exist

    // Simulate a DB error during credentials creation
    mockCreateCredentials.mockRejectedValueOnce(new Error('DB error'));

    await handleRegister(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'Server error' });
  });

  it('should create a new user and credentials', async () => {
    // Mockowanie sprawdzenia, że login, email i nazwa nie istnieją
    mockFindUnique.mockImplementation((query) => {
      if (query.where.login) return null;  // Login nie istnieje
      if (query.where.email) return null;  // Email nie istnieje
      if (query.where.name) return null;   // Nazwa nie istnieje
      return null;
    });
  
    // Mockowanie bcrypt
    const mockGenSalt = jest.fn().mockResolvedValue('salt');
    const mockHash = jest.fn().mockResolvedValue('hashedPassword');
    bcrypt.genSalt = mockGenSalt;
    bcrypt.hash = mockHash;
  
    // Mockowanie stworzenia poświadczeń i użytkownika
    mockCreateCredentials.mockResolvedValueOnce({ id: 2 });
  
    // Mockowanie daty
    const mockDate = new Date('2023-11-18T10:00:00Z');
    jest.spyOn(global, 'Date').mockImplementation(() => mockDate);
  
    // Mockowanie stworzenia użytkownika
    mockCreateUser.mockResolvedValueOnce({
      id: 1,
      name: 'john_doe',
      picture: '/profile-picture-2.png',
      status: 'active',
      firstname: 'John',
      surname: 'Doe',
      city: { connect: { id: 1 } },
      country: { connect: { id: 1 } },
      state: { connect: { id: 1 } },
      admin: 0,
      birthdate: mockDate,
    });
  
    // Wywołanie funkcji rejestracji
    await handleRegister(req, res);
  
    // Sprawdzanie, czy poświadczenia zostały stworzone
    expect(mockCreateCredentials).toHaveBeenCalledWith({
      data: {
        login: req.body.login,
        password: 'hashedPassword',
        email: req.body.email,
      },
    });
  
    // Sprawdzamy wywołanie mockCreateUser z odpowiednimi danymi
    expect(mockCreateUser).toHaveBeenCalledWith(expect.objectContaining({
      data: {
        name: req.body.name,
        status: 'active',
        credentials: { connect: { id: 2 } },
        admin: 0,
        firstname: req.body.firstname,
        surname: req.body.surname,
        birthdate: new Date(req.body.birthdate), // Sprawdzamy, że jest to poprawna data
        created_at: expect.any(String), // Akceptujemy dowolny string w formacie ISO
        status_changed_at: expect.any(String), // Akceptujemy dowolny string w formacie ISO
        picture: '/profile-picture-2.png',
        city: { connect: { id: parseInt(req.body.City_id) } },
        state: { connect: { id: parseInt(req.body.State_id) } },
        country: { connect: { id: parseInt(req.body.Country_id) } },
      },
    }));
    
  
    // Sprawdzamy, czy odpowiedź zawiera status 201
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ message: 'User created successfully' });

  });

});
