const express = require('express');
const mongoose = require('mongoose');
const app = express();

 mongoose.connect('mongodb://127.0.0.1:27017/bit_project',{
   useNewUrlParser: true,
   useUnifiedTopology: true,
 })

.then(async () => {
  console.log('connected to MongoDB!');

  const Test = mongoose.model('test', new mongoose.Schema({ name: String}));
  await Test.create({ name: ' test document'});
})
.catch(err => {
  console.error('MongoDB connection error:', err);
});



app.get('/', (req, res) => {});

app.listen(3000, () => console.log( ' server running at http://localhost:3000'));