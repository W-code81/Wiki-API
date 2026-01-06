const express = require("express");
const app = express();
const port = process.env.PORT || 3000;
require("dotenv").config();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

const Schema = mongoose.Schema;

const articleSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true
  },
});

const Article = mongoose.model("Article", articleSchema);

app.get("/", (req, res) => {
  res.render("index");
});

app
  .route("/articles")
  .get( async (req, res) => {
    try {

      const foundArticles = await Article.find();

      res.send(foundArticles);

    } catch (err) {
      console.error("Sending error: ", err);
    }
  })

  .post( async (req, res) => {
    try {

      console.log(req.body.title);
      console.log(req.body.content);

      const newArticle = await Article.create({
        title: req.body.title,
        content: req.body.content,
      });

      res.send("Successfully added a new article.");

    } catch (err) {
      res.send("Posting error: ", err);
    }
  })

  .delete( async (req, res) => {
    try {

      const deleteArticles = await Article.deleteMany({});

      res.send("all articles were deleted successfully");

    } catch (err) {
      res.send("Deletion error: ", err);
    }
  });

// GETTING SPECIFIC ARTICLES
app
  .route("/articles/:title")
  .get( async (req, res) => {
    try {

      const Title =  req.params.title;

      const specificArticle = await Article.findOne({ title: Title });

      // specificArticle
      //   ? res.send(specificArticle)
      //   : console.log(`No articles matching the title : ${id} was found`);

      !specificArticle
        ? res.status(404).send(`Article with title : ${Title} not found`)
        : res.send(specificArticle);

    } catch (err) {
      console.error(err);
    }
  })

  // REPLACING THE ENTIRE DOCUMENT
  .put( async (req, res) => {
    // try {
    //   const Title = req.params.title;
    //   const { title, content } = req.body;

    //   Article.updateOne(
    //     { title: Title },
    //     { title: title, content: content },
    //     { overwrite: true } //legacy way of forcing a replacement
    //   );
    //   console.log("successfully updated article");

    // } catch (err) {
    //   console.error("PUT error: ", err);
    // }

    try {

      const Title = req.params.title;
      const { title, content } = req.body;

      // Validation to ensure both title and content are provided
      if (!title || !content) {
        return res.status(400).send("Both title and content are required for replacement.");
      }

      const result = await Article.replaceOne(
        { title: Title },
        { title: title, content: content }
      );

      // Check if any document was matched and replaced
      result.matchedCount === 0  
      ? res.status(404).send(`Article with title : ${Title} not found`)
      : res.send("successfully replaced article");

    } catch (err) {
      console.error("PUT error: ", err);
    }
  })

  // UPDATING A SPECIFIC FEILD IN THE DOCUMENT
  .patch( async (req, res) => {
    try {

      const Title = req.params.title;
      const result = await Article.updateOne(
        { title: Title },
        { $set: req.body },
        { runValidators: true } // Ensures that the updated fields adhere to the schema
        );

        // Check if any document was matched and updated
      result.matchedCount === 0
      ? res.status(404).send(`Article with title : ${Title} not found`)
      : res.send("successfully updated article")

    } catch (err) {
      console.error("PATCH error: ", err);
    }
  })

  // DELETING A SPECIFIC DOCUMENT
  .delete( async (req, res) => {
    try {

      const Title = req.params.title;
      const result = await Article.deleteOne({ title: Title });

      // Check if any document was deleted
      result.deletedCount === 0 
      ? res.status(404).send(`Article with title : ${Title} not found`)
      : res.send("successfully deleted the article");

    } catch (err) {
      console.error("DELETE error: ", err);
    }
  });

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
