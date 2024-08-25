import React from 'react'
import { useEffect } from 'react'
import {axiosPrivate} from '../api/axios'

//dopracuj Logout

const Logout = () => {
  useEffect(() => {
    const logout = async () => {
      try {
        await axiosPrivate.post('/logout', {}, {
          withCredentials: true // automatyczne przesłanie ciasteczek. {} jest potrzebne jako drugi argument, mimo że jest puste.
        });
        console.log('Wylogowano pomyślnie');
      } catch (error) {
        console.error("Nie udało się wylogować: ", error);
      }
    };

    logout(); 
    Navigate('/home')
  }, []);
  return (
    <div>Logging out of Happening...</div>
  )
}

export default Logout