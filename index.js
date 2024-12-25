require('dotenv').config();
const express = require('express')
const cors = require('cors')
const app = express()
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());



const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://${process.env.db_user}:${process.env.db_password}@cluster0.ezhxw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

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

        const ServiceCollection = client.db('ServiceData').collection('services');
        const reviewCollection = client.db('ServiceData').collection('reviews');

        app.post('/services', async (req, res) => {
            const service = req.body;
            const result = await ServiceCollection.insertOne(service);
            res.send(result);
        })


        app.get('/services', async (req, res) => {
            const result = await ServiceCollection.find()
                .limit(6)
                .toArray();
            res.send(result);
        })
        app.get('/servicesAll', async (req, res) => {
            const result = await ServiceCollection.find()
                .toArray();
            res.send(result);
        })

        app.get('/services/:id',async(req,res)=>{
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result= await ServiceCollection.findOne(query);
            res.send(result);
        })

        app.get('/servicesByEmail', async (req, res) => {
            const email = req.query.email; // Extract email from query parameters
            console.log('user email', email);
            const query = { userEmail: email };
            const result = await ServiceCollection.find(query).toArray();
            res.send(result);
        });
        

        app.delete('/services/:id',async(req, res)=>{
            const id = req.params.id;
            const query = {_id:new ObjectId(id)};
            const result = await ServiceCollection.deleteOne(query);
            res.send(result)
        })

        app.put('/updateServices/:id',async(req,res)=>{
            const id = req.params.id;
            const filter = {_id: new ObjectId(id)};
            const updatedService = req.body;
            const option={upsert:true};
            const service= {
                $set:{
                    serviceImage: updatedService.serviceImage,
                    serviceTitle: updatedService.serviceTitle,
                    description: updatedService.description,
                    price: updatedService.price
                }
            }
            const result = await ServiceCollection.updateOne(filter,service,option)
            res.send(result);
        })

        // review collection

        app.post('/reviews',async(req , res)=>{
            const review = req.body;
            const result = reviewCollection.insertOne(review);
            res.send(result);
        })

        

        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();
        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})