import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'; 
import { BrowserRouter } from 'react-router-dom'; 
import Login from '../Login'; 

  //validacja -pola puste
  describe('Login component', () => {
  test('displays validation errors when inputs are empty on form submit', async () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    const loginButton = screen.getByRole('button', { name: /login/i });

    // zatwiedzamy button bez wprowadzenia dancyh
    fireEvent.click(loginButton);

    // wyswietlanie bledpw walidacji 
    expect(await screen.findByText(/email or login is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });
});
