const { PrismaClient } = require('@prisma/client'); 
const prisma = new PrismaClient(); 


const getCountries = async(req,res)=>{
    try{
      const countries = await prisma.country.findMany({select: {id:true,name:true}});
      res.json(countries);
    }catch(error){
      res.status(500).json({error: "Could not fetch countries"});
    }
  };
  
const getStates = async (req, res) => {
    try {
      const country = Number(req.query.country); 
      console.log(country);
    
      const states = await prisma.state.findMany({
        where: { Countries_id: country },
        select: { id: true, name: true } 
      });
      res.json(states);
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: "Could not fetch States" });
    }
};
  
  
const getCities = async (req, res) => {
    try {
      const state = Number(req.query.state);
      console.log(state);
    
      const cities = await prisma.city.findMany({
        where: { State_id: state },
        select: { id: true, name: true }
      });
      res.json(cities);
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: "Could not fetch Cities" });
    }
  };

  module.exports = {getCities,getCountries,getStates};