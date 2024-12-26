## Details

This Service API allows for managing services and reviews, including functionality for adding, updating, deleting, and retrieving data. The API uses MongoDB as the database, JWT for authentication, and includes secure token handling via cookies.

### Key Features:
- **Services Management**:
  - Add, update, and delete services.
  - Retrieve all services or filter by search and category.
  - Retrieve services based on user email.

- **Reviews Management**:
  - Add, update, and delete reviews.
  - Retrieve reviews for a specific service or by user email.
  - Merge reviews with service details.

- **JWT Authentication**:
  - Issue secure tokens with expiration.
  - Verify tokens for protected routes.
  - Logout functionality with cookie clearing.

- **Database**:
  - MongoDB is used for data storage.
  - Collections: `services` and `reviews`.

### API Endpoints:

#### Services
- `POST /services` - Add a new service.
- `GET /services` - Retrieve a limited list of services.
- `GET /servicesByEmail` - Get services by user email.
- `GET /servicesAll` - Retrieve all services with search and filter capabilities.
- `GET /services/:id` - Get a specific service by ID.
- `PUT /updateServices/:id` - Update a specific service.
- `DELETE /services/:id` - Delete a specific service.

#### Reviews
- `POST /reviews` - Add a new review.
- `GET /reviews/:id` - Get reviews for a specific service.
- `GET /reviewsByEmail` - Retrieve reviews by user email (requires authentication).
- `PUT /updateReviews/:id` - Update a review by ID.
- `DELETE /reviews/:id` - Delete a review by ID (requires authentication).

#### Authentication
- `POST /jwt` - Generate a JWT token.
- `POST /logout` - Clear the JWT token.

#### Root
- `GET /` - Test the server status with a simple "Hello World!" message.

### CORS Configuration
The API allows requests from the following origins:
- `http://localhost:5176`
- `https://b10-assignment-11-593fd.web.app`
- `https://b10-a-11-honestview.netlify.app/`
- `https://b10-assignment-11-593fd.firebaseapp.com`

### Environment Variables
- `PORT`: The port on which the server runs.
- `db_user`: MongoDB username.
- `db_password`: MongoDB password.
- `SECRET_KEY`: Secret key for JWT token generation.

### Middleware
- `cors`: Configured for secure cross-origin requests.
- `express.json()`: Parses incoming JSON requests.
- `cookie-parser`: Handles cookie-based token storage.

### Error Handling
The API includes error handling for all endpoints, with proper status codes and descriptive error messages.
