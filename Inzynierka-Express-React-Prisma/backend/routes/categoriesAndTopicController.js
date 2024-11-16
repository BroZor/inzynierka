const { PrismaClient } = require('@prisma/client'); 
const prisma = new PrismaClient(); 


const getCategories = async(req,res)=>{
    try{
      const categories = await prisma.category.findMany({select: {id:true,name:true}});
      res.json(categories);
    }catch(error){
      res.status(500).json({error: "Could not fetch categories"});
    }
  };
  
const getTopics = async(req,res)=>{
    try{
      const topics = await prisma.topic.findMany({select: {id:true,name:true}});
      res.json(topics);
    }catch(error){
      res.status(500).json({error: "Could not fetch topics"});
    }
  };
  module.exports ={getCategories,getTopics};
  