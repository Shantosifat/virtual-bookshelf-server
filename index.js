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

    // GET all tasks ( email filter)
    app.get("/books", async (req, res) => {
      const email = req.query.email;
      const query = email ? { email } : {};
      const result = await booksCollection.find(query).toArray();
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

    // hnadle upvote(if its an array)
    app.patch("/upvote/:bookId", async (req, res) => {
      const id = req.params.bookId;
      const email = req.body.email;
      const filter = { _id: new ObjectId(id) };
      const bookData = await booksCollection.findOne(filter);
      // check if the user has already liked the book or not
      // const alreadyVoted = bookData?.upvoted.includes(email);
      const alreadyVoted = bookData.upvoted.includes(email);
      console.log("ekdm shurute haal >", alreadyVoted);
      const updateDoc = alreadyVoted
        ? {
            $pull: {
              // dislike book(pop email from upvote array)
              upvoted: email,
            },
          }
        : {
            $addToSet: {
              // like book(push email in upvote array)
              upvoted: email,
            },
          };
      await booksCollection.updateOne(filter, updateDoc);
      console.log("ekdm seshe haal >", !alreadyVoted);

      res.send({
        message: alreadyVoted ? "dislike success" : "like success",
        liked: !alreadyVoted,
      });
    });

    // add or update review
    app.patch("/review/:bookId", async (req, res) => {
      const { bookId } = req.params;
      const { email, name, text } = req.body;

      const filter = { _id: new ObjectId(bookId), "reviews.email": email };
      const updateIfExists = {
        $set: { "reviews.$.text": text, "reviews.$.timestamp": new Date() },
      };

      const result = await booksCollection.updateOne(filter, updateIfExists);

      if (result.modifiedCount === 0) {
        await booksCollection.updateOne(
          { _id: new ObjectId(bookId) },
          {
            $push: {
              reviews: { email, name, text, timestamp: new Date() },
            },
          }
        );
      }

      const updated = await booksCollection.findOne({
        _id: new ObjectId(bookId),
      });
      res.send(updated);
    });

    // remove a review
    app.delete("/review/:bookId", async (req, res) => {
      const { bookId } = req.params;
      const { email } = req.body;

      await booksCollection.updateOne(
        { _id: new ObjectId(bookId) },
        { $pull: { reviews: { email } } }
      );

      const updated = await booksCollection.findOne({
        _id: new ObjectId(bookId),
      });
      res.send(updated);
    });
    // reading tracker
app.patch("/book-status/:id", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const updated = await Book.findByIdAndUpdate(id, { status }, { new: true });
    res.send(updated);
  } catch (err) {
    res.status(500).send({ error: "Failed to update status" });
  }
});


    // user collection
    app.get("/users", async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    // save the user data
    app.post("/users", async (req, res) => {
      const userProfile = req.body;
      console.log("New User:", userProfile);
      const result = await usersCollection.insertOne(userProfile);
      res.send(result);
    });

    // Send a ping to confirm a successful connection

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Welcome to my Book Store");
});

app.listen(port, () => {
  console.log(`Server listening at port ${port}`);
});
