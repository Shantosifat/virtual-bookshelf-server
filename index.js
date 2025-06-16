const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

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
  },
});
async function run() {
  try {
    const database = client.db("virtual-bookshelf");
    const booksCollection = database.collection("books");
    const usersCollection = database.collection("user");
    

    app.get("/books", async (req, res) => {
      const result = await booksCollection.find().toArray();
      console.log(result);
      res.send(result);
    });

  

    // save the boodata in db/ add book
    app.post("/add-book", async (req, res) => {
      const bookData = req.body;
      const result = await booksCollection.insertOne(bookData);
      console.log(bookData);
      res.status(201).send(result);
    });

    // get a single bookd by id
    app.get("/book/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const result = await booksCollection.findOne(filter);
      console.log(result);
      res.send(result);
    });
    // update book
    app.put("/update/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedData = req.body;
      const updatedDoc = {
        $set: updatedData,
      };
      const result = await booksCollection.updateOne(
        filter,
        updatedDoc,
        options
      );
      res.send(result);
    });
    // DELETE Book
    app.delete("/delete/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await booksCollection.deleteOne(query);
      res.send(result);
    });

    // user collection
    app.get('/users', async(req, res)=>{
      const result = await usersCollection.find().toArray();
      res.send(result)
    })

    // save the user data
     app.post("/users", async (req, res) => {
      const userProfile = req.body;
      console.log("New User:", userProfile);
      const result = await usersCollection.insertOne(userProfile);
      res.send(result);
    });

    //  app.post("/users", async (req, res) => {
    //   const userData = req.body;
    //   const result = await usersCollection.insertOne(userData);
    //   res.send(result);
    // });
    // Send a ping to confirm a successful connection

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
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
