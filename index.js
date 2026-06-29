const dns = require('node:dns');
dns.setServers(['1.1.1.1', '1.0.0.1']); 

const express = require('express');
const cors = require("cors");
const app = express()
const port = process.env.PORT || 5000


app.use(cors());
app.use(express.json());
require('dotenv').config();


app.get('/', (req, res) => {
  res.send('Hello World!')
})


const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = process.env.MONGODB_URI;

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
    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });

    const db = client.db("expense-tracker");
    const expenseCollection = db.collection("expenses");

    app.get('/expenses', async(req, res) => {
        const { category, from, to } = req.query;

        const query = {};

        // CATEGORY   
        if (category) {
          query.category = category;
        }

        // DATE 
        if (from && to) {
          query.date = {
            $gte: from,
            $lte: to,
          };
        }
        const expense = await expenseCollection.find(query).toArray();
        res.json(expense);
    })

    app.post('/expenses', async(req,res) => {
        const data = req.body;

        const result = await expenseCollection.insertOne(data);

        res.json(result);
    })

    app.patch("/expenses/:id", async (req, res) => {
        const { id } = req.params;
        const updateData = req.body;

        const result = await expenseCollection.updateOne(
            {
            _id: new ObjectId(id),
            },
            {
            $set: updateData,
            }
        );

        res.json(result);
    });

    app.delete("/expenses/:id", async (req, res) => {
        const { id } = req.params;

        const result = await expenseCollection.deleteOne({
            _id: new ObjectId(id),
        });

        res.json(result);
    });

    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})