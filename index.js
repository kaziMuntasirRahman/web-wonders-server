const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 8000;
//----------mongodb
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSKEY}@clustermuntasir.bwzlexy.mongodb.net/?retryWrites=true&w=majority&appName=clusterMuntasir`;

//middleware
app.use(cors());
app.use(express.json());


app.get('/', async (req, res) => {
  res.send("hello from the server side");
})

app.get('/test', async (req, res) => {
  res.send("hello, this is testing...");
})


// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    
    
    const blogDB = client.db('BlogDatabase');
    const wishlistDB = client.db('BlogWishList');
    
    app.get('/testing', async (req, res) => {
      res.send("hello, this is testing inside run function");
    })
    //get all blogs
    app.get('/blog', async(req, res)=>{
      const result = await blogDB.listCollections().toArray();
      res.send(result);
    })
    
    //get user blog data (supports search, category filter, sort and pagination)
    //query params: ?search=...&category=...&sort=newest|oldest&page=1&limit=10
    app.get('/blog/:email', async(req, res)=>{
      const userEmail = req.params.email;
      const { search, category, sort = 'newest', page = '1', limit = '10' } = req.query;
      const userBlogCollection = blogDB.collection(userEmail);
      const query = {};
      if (search) {
        const regex = new RegExp(search, 'i');
        query.$or = [{ title: regex }, { category: regex }];
      }
      if (category) {
        query.category = category;
      }
      const sortOrder = sort === 'oldest' ? 1 : -1;
      const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
      const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
      const total = await userBlogCollection.countDocuments(query);
      const result = await userBlogCollection.find(query)
        .sort({ _id: sortOrder })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize)
        .toArray();
      res.send({ total, page: pageNumber, limit: pageSize, blogs: result });
    })
    
    //get a single blog by id
    app.get('/blog/:email/:id', async(req, res)=>{
      const userEmail = req.params.email;
      const id = req.params.id;
      if (!ObjectId.isValid(id)) {
        return res.status(400).send({ message: 'Invalid blog id' });
      }
      const userBlogCollection = blogDB.collection(userEmail);
      const result = await userBlogCollection.findOne({ _id: new ObjectId(id) });
      if (!result) {
        return res.status(404).send({ message: 'Blog not found' });
      }
      res.send(result);
    })

    //post to blog database
    app.post('/blog/:email', async(req, res)=>{
      const userEmail = req.params.email;
      const newBlog = req.body;
      const userBlogCollection = blogDB.collection(userEmail);
      const result = await userBlogCollection.insertOne(newBlog);
      res.send(result);
    })

    //delete a blog
    app.delete('/blog/:email/:id', async(req, res)=>{
      const userEmail = req.params.email;
      const id = req.params.id;
      const query = {_id: new ObjectId(id)};
      const userBlogCollection = blogDB.collection(userEmail);
      const result = await userBlogCollection.deleteOne(query);
      res.send(result);
    })

    //get wishlist (supports search and sort)
    //query params: ?search=...&sort=newest|oldest
    app.get('/wishlist/:email', async(req, res)=>{
      const email = req.params.email;
      const { search, sort = 'newest' } = req.query;
      const userWishListCollection = wishlistDB.collection(email);
      const query = {};
      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'i');
        query.$or = [{ title: regex }, { category: regex }];
      }
      const sortOrder = sort === 'oldest' ? 1 : -1;
      const result = await userWishListCollection.find(query)
        .sort({ _id: sortOrder })
        .toArray();
      res.send(result);
    })

    //post to wishlist blog database
    app.post('/wishlist/:email', async(req, res)=>{
      const userEmail = req.params.email;
      const newBlog = req.body;
      const userWishListCollection = wishlistDB.collection(userEmail);
      const result = await userWishListCollection.insertOne(newBlog);
      res.send(result);
    })
    
    //delete blog from wishlist
    app.delete('/wishlist/:id', async(req, res)=>{
      const id = req.params.id;
      const userEmail = req.body.email;
      const query = {_id: new ObjectId(id)};
      const userWishListCollection = wishlistDB.collection(userEmail);
      const result = await userWishListCollection.deleteOne(query);
      res.send(result);
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
// run().catch(console.dir);

// Call the run function
run().then(() => {
  app.listen(port, () => {
    console.log("Server is running successfully on port: " + port);
  });
}).catch(error => {
  console.error('Error running the application:', error);
});


