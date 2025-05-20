const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
require('./Db');

const router = require('./routes');
app.use(router);

app.listen(8000, () => {
  console.log('App connected @http://localhost:8000');
});
