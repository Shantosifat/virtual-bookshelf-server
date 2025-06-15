const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion } = require('mongodb');


const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
async function run() {
  try {

    const database = client.db('virtual-bookshelf');
    const booksCollection = database.collection('books');
    const usersCollection = database.collection('user');

    app.get('/books', async(req, res)=>{
        const result = await booksCollection.find().toArray();
        console.log(result);
        res.send(result)
    })

    // save the boodata in db
    app.post('/add-book', async(req, res)=>{
        const bookData = req.body;
        const result = await booksCollection.insertOne(bookData)
        console.log(bookData);
        res.status(201).send({...result, message : "thnaks vai, paisi"})
    })
    // Send a ping to confirm a successful connection

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Welcome to my Book Store");
});

app.listen(port, () => {
  console.log(`Server listening at port ${port}`);
});