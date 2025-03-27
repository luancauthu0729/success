const mongoose = require('mongoose');
const { Schema, model } = require('mongoose');
const Institute =require('./Db/models/InstituteSchema')
// Define the schema
require('dotenv').config();
// Connect to MongoDB (replace with your connection string)  // Replace with your MongoDB URI
mongoose.connect( `${process.env.DB_URL}`)
  .then(async () => {
    console.log('Connected to MongoDB');

    // Check if the default institute exists
    const count = await Institute.countDocuments({ instituteCode: '1' });
    if (count === 0) {
      await Institute.create({ instituteName: 'default', instituteCode: '1' });
      console.log('Default Institute added');
    } else {
      console.log('Default Institute already exists');
    }

    // Close the database connection
    mongoose.connection.close();
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error);
    mongoose.connection.close();
  });
