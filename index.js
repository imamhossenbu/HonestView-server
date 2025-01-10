require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cookieParser = require('cookie-parser');
const app = express();
const port = process.env.PORT || 3000;

// CORS Configuration
const corsOptions = {
    origin: ['http://localhost:5173', 'https://b10-assignment-11-593fd.web.app', 'https://b10-a-11-honestview.netlify.app/', 'https://b10-assignment-11-593fd.firebaseapp.com'],
    credentials: true,
    optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// MongoDB Connection Setup
const uri = `mongodb+srv://${process.env.db_user}:${process.env.db_password}@cluster0.ezhxw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

const verifyToken = (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) return res.status(401).send({ message: 'unauthorized' })
    jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).send({ message: 'unauthorized' })
        }
        req.user = decoded;

        next();
    })

}

async function run() {
    try {
        // Connect to MongoDB
        // await client.connect();
        // console.log('Successfully connected to MongoDB!');

        // Collections
        const ServiceCollection = client.db('ServiceData').collection('services');
        const reviewCollection = client.db('ServiceData').collection('reviews');

        // Service Endpoints
        app.post('/services', async (req, res) => {
            try {
                const service = req.body;
                const result = await ServiceCollection.insertOne(service);
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error adding service' });
            }
        });

        app.get('/services', async (req, res) => {
            try {
                const result = await ServiceCollection.find().limit(6).toArray();
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error fetching services' });
            }
        });

        app.get('/servicesByEmail', async (req, res) => {
            const email = req.query.email;
            console.log('user email', email);
            const query = { userEmail: email };
            const result = await ServiceCollection.find(query).toArray();
            res.send(result);
        });

        app.get('/servicesAll', async (req, res) => {
            try {
                const { filter, search } = req.query;
                const query = {
                    $or: [
                        { serviceTitle: { $regex: search, $options: 'i' } },
                        { category: { $regex: search, $options: 'i' } },
                        { companyName: { $regex: search, $options: 'i' } },
                    ],
                };
                if (filter) query.category = filter;

                const result = await ServiceCollection.find(query).toArray();
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error fetching services' });
            }
        });

        app.get('/services/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await ServiceCollection.findOne(query);
            res.send(result);
        })

        app.delete('/services/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const result = await ServiceCollection.deleteOne({ _id: new ObjectId(id) });
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error deleting service' });
            }
        });

        app.get('/count', async (req, res) => {
            try {
                const servicesCount = await ServiceCollection.countDocuments();
                const reviewsCount = await reviewCollection.countDocuments();
                
                // Return a static count for users or any relevant placeholder
                // const userCount = await ServiceCollection.distinct('userEmail').then(uniqueEmails => uniqueEmails.length);
                const emailCount = await ServiceCollection.countDocuments({ userEmail: { $exists: true } });

                
        
                res.send({
                    servicesCount,
                    reviewsCount,
                   emailCount
                });
            } catch (error) {
                console.error('Error fetching counts:', error);
            }
        });
        

        app.put('/updateServices/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const updatedService = req.body;
                const result = await ServiceCollection.updateOne(
                    { _id: new ObjectId(id) },
                    {
                        $set: {
                            serviceImage: updatedService.serviceImage,
                            serviceTitle: updatedService.serviceTitle,
                            description: updatedService.description,
                            price: updatedService.price,
                        },
                    },
                    { upsert: true }
                );
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error updating service' });
            }
        });

        // Review Endpoints
        app.post('/reviews', async (req, res) => {
            try {
                const review = req.body;
                const result = await reviewCollection.insertOne(review);
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error adding review' });
            }
        });
        app.get('/reviews/:id', async (req, res) => {
            const id = req.params.id;
            const query = { serviceId: id }
            const result = await reviewCollection.find(query).toArray();
            res.send(result)
        })

        app.get('/reviewsByEmail', verifyToken, async (req, res) => {
            try {
                const decodedEmail = req.user?.email; // From JWT
                const email = req.query.email;
        
                if (decodedEmail !== email) {
                    return res.status(401).send({ message: 'unauthorized access' });
                }
        
                const reviews = await reviewCollection.find({ email }).toArray();
                const serviceIds = reviews.map((review) => new ObjectId(review.serviceId));
                const services = await ServiceCollection.find({ _id: { $in: serviceIds } }).toArray();
        
                const mergedData = reviews.map((review) => {
                    const service = services.find((s) => s._id.toString() === review.serviceId);
                    return { ...review, serviceDetails: service || null };
                });
        
                res.send(mergedData);
            } catch (error) {
                res.status(500).send({ message: 'Error fetching reviews by email' });
            }
        });
        

        app.delete('/reviews/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const result = await reviewCollection.deleteOne({ _id: new ObjectId(id) });
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error deleting review' });
            }
        });

        app.put('/updateReviews/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const updatedReviews = req.body;
                const result = await reviewCollection.updateOne(
                    { _id: new ObjectId(id) },
                    {
                        $set: {
                            reviewText: updatedReviews.reviewText,
                            rating: updatedReviews.rating,
                        },
                    },
                    { upsert: true }
                );
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: 'Error updating review' });
            }
        });

        // JWT Token Endpoint
        app.post('/jwt', (req, res) => {
            try {
                const email = req.body;
                const token = jwt.sign(email, process.env.SECRET_KEY, { expiresIn: '5h' });
                res.cookie('token', token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
                }).send({ success: true });
            } catch (error) {
                res.status(500).send({ message: 'Error generating token' });
            }
        });

        // Logout Endpoint
        app.post('/logout', (req, res) => {
            res.clearCookie('token', {
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            }).send({ success: true });
        });

        // Root Endpoint
        app.get('/', (req, res) => {
            res.send('Hello World!');
        });

        // Start the Server
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    } catch (error) {
        console.error('Error during server setup:', error);
    }
}

run().catch((error) => console.error('Failed to run server:', error));