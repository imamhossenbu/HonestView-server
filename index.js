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
            const filter = req.query.filter;
            const search = req.query.search;
            let query = {
                $or: [
                  { serviceTitle: { $regex: search, $options: 'i' } },
                  { category: { $regex: search, $options: 'i' } },
                  { companyName: { $regex: search, $options: 'i' } }
                ]
              };
            if(filter) query.category = filter;
            const result = await ServiceCollection.find(query)
                .toArray();
            res.send(result);
        })


        // app.get('/categories',async(req, res)=>{
        // })

        app.get('/services/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await ServiceCollection.findOne(query);
            res.send(result);
        })

        app.get('/servicesByEmail', async (req, res) => {
            const email = req.query.email;
            console.log('user email', email);
            const query = { userEmail: email };
            const result = await ServiceCollection.find(query).toArray();
            res.send(result);
        });


        app.delete('/services/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await ServiceCollection.deleteOne(query);
            res.send(result)
        })

        app.put('/updateServices/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) };
            const updatedService = req.body;
            const option = { upsert: true };
            const service = {
                $set: {
                    serviceImage: updatedService.serviceImage,
                    serviceTitle: updatedService.serviceTitle,
                    description: updatedService.description,
                    price: updatedService.price
                }
            }
            const result = await ServiceCollection.updateOne(filter, service, option)
            res.send(result);
        })

        // review collection

        app.post('/reviews', async (req, res) => {
            const review = req.body;
            const result = reviewCollection.insertOne(review);
            res.send(result);
        })

        app.get('/reviews/:id', async (req, res) => {
            const id = req.params.id;
            const query = { serviceId: id }
            const result = await reviewCollection.find(query).toArray();
            res.send(result)
        })


        app.get('/reviewsByEmail', async (req, res) => {
            const email = req.query.email;
            console.log('user email', email);

            try {
                // Step 1: Fetch reviews by the user's email
                const reviews = await reviewCollection.find({ email: email }).toArray();

                // Step 2: Convert serviceIds to ObjectId
                const serviceIds = reviews.map((review) => new ObjectId(review.serviceId));

                // Step 3: Fetch corresponding services
                const services = await ServiceCollection.find({ _id: { $in: serviceIds } }).toArray();

                // Step 4: Merge reviews with service details
                const mergedData = reviews.map((review) => {
                    const service = services.find((s) => s._id.toString() === review.serviceId);
                    return { ...review, serviceDetails: service || null };
                });

                res.send(mergedData);
            } catch (error) {
                console.error('Error fetching reviews with service data:', error);
                res.status(500).send({ message: 'Error fetching data' });
            }
        });


        app.delete('/reviews/:id',async(req , res)=>{
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await reviewCollection.deleteOne(query);
            res.send(result)
        })

        app.put('/updateReviews/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) };
            const updatedReviews = req.body;
            const option = { upsert: true };
            const review = {
                $set: {
                    reviewText: updatedReviews.reviewText,
                    rating: updatedReviews.rating
                }
            }
            const result = await reviewCollection.updateOne(filter, review, option)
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