const mongoose = require('mongoose');
const { Schema, model } = require('mongoose');

// Define the category schema
const categorySchema = Schema({
  category: { type: String, required: true },
  instituteCode: { type: String, required: true },
});

const Category = model('Category', categorySchema);

// Connect to MongoDB (replace with your connection string)
const dbURI = 'mongodb://localhost:27017/Quiz-Application';  // Replace with your MongoDB URI
mongoose.connect(dbURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to MongoDB');

    // List of categories to insert
    const categories = [
      { category: 'BIOLOGY', instituteCode: '1' },
      { category: 'MATHEMATICS', instituteCode: '1' },
      { category: 'PHYSICS', instituteCode: '1' },
      { category: 'CHEMISTRY', instituteCode: '1' },
    ];

    // Insert categories if they don't already exist
    for (const cat of categories) {
      const existingCategory = await Category.findOne({ category: cat.category, instituteCode: cat.instituteCode });
      if (!existingCategory) {
        await Category.create(cat);
        console.log(`${cat.category} category added`);
      } else {
        console.log(`${cat.category} category already exists`);
      }
    }

    // Close the database connection
    mongoose.connection.close();
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error);
    mongoose.connection.close();
  });
