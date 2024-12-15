import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'; 
import { BrowserRouter } from 'react-router-dom'; 
import Login from '../Login'; 


  //wprowadzanie prawidlowych wartosci do logowania
  describe('Login component', () => {
  test('allows user to type into the username and password fields', () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    const userInput = screen.getByLabelText(/email or login/i);
    const passwordInput = screen.getByLabelText(/password/i);

    //pole na login
    fireEvent.change(userInput, { target: { value: 'testuser' } });
    expect(userInput.value).toBe('testuser');

    //  pole na haslo
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    expect(passwordInput.value).toBe('password123');
  });

  
});
