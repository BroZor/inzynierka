import React from 'react';
import "./css/Register.css"
const Register = () => {
  return (
    <div>
      <h1>Register Page</h1>
      <form method="post">
        <label for="login">Login:</label>
        <input type="text" id="login"/>
        
        <label for="password">Password:</label>
        <input type="password" id="password"/>
        
        <label for="email">Email:</label>
        <input type="text" id="email"/>

        <label for="name">Name:</label>
        <input type="text" id="name"/>
        
        <label for="firstname">Firstname:</label>
        <input type="text" id="firstname"/>

        <label for="surname">Surname:</label>
        <input type="text" id="surname"/>

        <label for="birthdate">Birthdate:</label>
        <input type="date" id="birthdate"/>

        <label for="country">Country:</label>
        <select id="country">
        </select>

        <label for="city">City:</label>
        <select id="city">
        </select>

        <label for="state">State:</label>
        <select id="state">
        </select>

        <input type="submit" value="submit"/>
      </form>
    </div>
  );
}

export default Register;