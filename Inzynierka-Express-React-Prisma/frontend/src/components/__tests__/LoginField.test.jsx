import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'; 
import { BrowserRouter } from 'react-router-dom'; 
import Login from '../Login'; 


describe('Login component', () => {
  test('renders login form with username and password inputs and login button', () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    // pole na login istnieje
    const userInput = screen.getByLabelText(/email or login/i);
    expect(userInput).toBeInTheDocument();

    // pole na haslo istnieje
    const passwordInput = screen.getByLabelText(/password/i);
    expect(passwordInput).toBeInTheDocument();

    // button istnieje
    const loginButton = screen.getByRole('button', { name: /login/i });
    expect(loginButton).toBeInTheDocument();
  });
});