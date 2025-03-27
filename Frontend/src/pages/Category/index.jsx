import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
import './category.css';

const Category = () => {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchCategories = async () => {
    try {
      // Fetch categories with Authorization header
      const response = await axios.get('/categories/default', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      // Set the categories data
      console.log(response.data);
      setCategories(response.data);
    } catch (err) {
      // Error handling if the fetch fails
      setError('Failed to fetch categories');
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    // Fetch categories and scores when the component mounts
    fetchCategories();
  }, []);

  return (
    <div className="category">
      <div className="outline">
        <h2 className="category-h2">Chọn Môn Học</h2>
        {error && <p className="error-message">{error}</p>} {/* Show error if fetch fails */}
        <div className="cards">
          {categories.map((category) => (
            <div
              key={category._id}  // Use unique ID to avoid key duplication
              className={`card ${category.category.toLowerCase()}card`}
              onClick={() => navigate(`/quiz/${category.category}`)}
            >
              <span>{category.category}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Category;
