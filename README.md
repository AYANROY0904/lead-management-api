# Lead Management System

A comprehensive Lead Management System backend with Role-Based Access Control (RBAC) built with Node.js, Express.js, and MongoDB.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Admin can create and manage users (Managers and Sales Reps)
- **Lead Management**: Complete CRUD operations for leads with role-based permissions
- **Role-Based Permissions**:
  - **Admin**: Can create users, manage all leads
  - **Manager**: Can manage leads and assign them to sales reps
  - **Sales Rep**: Can only update assigned leads (status to engaged/disposed and notes)

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB
- Docker (optional)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd lead-management-system
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the application:
```bash
# Development
npm run dev

# Production
npm start
```

### Docker Setup

1. Build and run with Docker Compose:
```bash
npm run docker:up
```

2. Stop the containers:
```bash
npm run docker:down
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@leadmanagement.com",
  "password": "admin123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### User Management (Admin Only)

#### Create User
```http
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "manager"
}
```

#### Get All Users
```http
GET /api/users?role=manager&page=1&limit=10
Authorization: Bearer <token>
```

#### Get Sales Representatives
```http
GET /api/users/sales-reps
Authorization: Bearer <token>
```

### Lead Management

#### Create Lead (Admin/Manager)
```http
POST /api/leads
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "company": "ABC Corp",
  "source": "Website",
  "notes": "Interested in our services",
  "assignedTo": "648a1b2c3d4e5f6789012345"
}
```

#### Get All Leads
```http
GET /api/leads?status=new&page=1&limit=10
Authorization: Bearer <token>
```

#### Get Lead by ID
```http
GET /api/leads/648a1b2c3d4e5f6789012345
Authorization: Bearer <token>
```

#### Update Lead
```http
PATCH /api/leads/648a1b2c3d4e5f6789012345
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "contacted",
  "notes": "First contact made"
}
```

#### Sales Rep Update (Limited)
```http
PATCH /api/leads/648a1b2c3d4e5f6789012345
Authorization: Bearer <sales_rep_token>
Content-Type: application/json

{
  "status": "engaged",
  "notes": "Customer is interested"
}
```

#### Assign Lead to Sales Rep (Admin/Manager)
```http
PATCH /api/leads/648a1b2c3d4e5f6789012345/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "salesRepId": "648a1b2c3d4e5f6789012346"
}
```

#### Delete Lead (Admin/Manager)
```http
DELETE /api/leads/648a1b2c3d4e5f6789012345
Authorization: Bearer <token>
```

#### Get Lead Statistics
```http
GET /api/leads/stats
Authorization: Bearer <token>
```

## Default Admin Credentials

- **Email**: admin@leadmanagement.com
- **Password**: admin123

## Role-Based Permissions

### Admin
- Create and manage users (Managers and Sales Reps)
- Full access to all leads
- View system statistics

### Manager
- Create, read, update, and delete leads
- Assign leads to sales representatives
- View leads statistics

### Sales Representative
- View only assigned leads
- Update assigned leads (status to 'engaged' or 'disposed' only)
- Add notes to assigned leads

## Lead Status Flow

- **new**: Initial status when lead is created
- **contacted**: Lead has been contacted
- **qualified**: Lead meets qualification criteria
- **engaged**: Lead is actively engaged (Sales Rep can set)
- **disposed**: Lead is no longer viable (Sales Rep can set)

## Error Handling

The API uses consistent error response format:

```json
{
  "status": "error",
  "message": "Error description"
}
```

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Rate limiting
- Helmet for security headers
- Input validation and sanitization
- CORS protection

## Development

### Scripts

- `npm start`: Start production server
- `npm run dev`: Start development server with nodemon
- `npm test`: Run tests
- `npm run docker:build`: Build Docker image
- `npm run docker:up`: Start with Docker Compose
- `npm run docker:down`: Stop Docker containers

### Project Structure

```
src/
├── config/
│   ├── database.js      # Database connection
│   └── config.js        # App configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── userController.js    # User management
│   └── leadController.js    # Lead management
├── middleware/
│   ├── auth.js          # Authentication middleware
│   ├── rbac.js          # Role-based access control
│   └── validation.js    # Input validation
├── models/
│   ├── User.js          # User model
│   └── Lead.js          # Lead model
├── routes/
│   ├── authRoutes.js    # Authentication routes
│   ├── userRoutes.js    # User routes
│   └── leadRoutes.js    # Lead routes
├── utils/
│   ├── jwt.js           # JWT utilities
│   └── errorHandler.js  # Error handling
└── app.js               # Express app setup
```

## Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/lead_management
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
BCRYPT_ROUNDS=12
```

## API Testing

You can test the API using tools like:
- Postman
- cURL
- HTTPie
- Insomnia

A Postman collection is recommended for comprehensive testing of all endpoints.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
