const express = require('express');
const app = express();
const bodyParser = require('body-parser'); 
// Call the bodyParser function to create the middleware that will parse JSON request bodies
const cors = require('cors');
// Call the cors function to create the middleware that will handle CORS requests

// Add middleware for handling CORS requests from index.html
app.use(cors());

// Add middleware for parsing request bodies here:
app.use(bodyParser.json());

app.use(express.static('public'));

// Mount your existing apiRouter below at the '/api' path.
const apiRouter = require('./server/api');

app.use('/api', apiRouter);

module.exports = app;