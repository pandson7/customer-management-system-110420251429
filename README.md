# Customer Management System

A comprehensive customer management system built with AWS CDK infrastructure and React frontend.

## Project Overview

This project provides a complete customer management solution with:
- **AWS CDK Infrastructure**: Serverless backend with DynamoDB, Lambda, and API Gateway
- **React Frontend**: Modern web interface for customer management
- **Comprehensive Documentation**: Architecture diagrams, specifications, and cost analysis
- **JIRA Integration**: Ready-to-use development stories

## Architecture

![Architecture Diagram](generated-diagrams/customer-management-architecture.png)

The system follows a serverless architecture pattern with:
- **API Gateway**: RESTful API endpoints
- **Lambda Functions**: Business logic processing
- **DynamoDB**: NoSQL database for customer data
- **React Frontend**: Single-page application

## Project Structure

```
customer-management-system-110420251429/
├── cdk-app/                    # AWS CDK Infrastructure
│   ├── lib/                    # CDK stack definitions
│   ├── bin/                    # CDK app entry point
│   ├── test/                   # Infrastructure tests
│   └── cdk.out/               # CDK synthesis output
├── frontend/                   # React application
│   ├── src/                    # Source code
│   ├── public/                 # Static assets
│   └── package.json           # Dependencies
├── specs/                      # Technical specifications
├── tasks/                      # Development tasks
├── pricing/                    # Cost analysis
├── generated-diagrams/         # Architecture diagrams
├── jira-stories-summary.md     # JIRA development stories
└── PROJECT_SUMMARY.md          # Project overview
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate credentials
- AWS CDK CLI installed (`npm install -g aws-cdk`)

### Infrastructure Deployment

1. Navigate to the CDK app directory:
   ```bash
   cd cdk-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Deploy the infrastructure:
   ```bash
   cdk deploy
   ```

### Frontend Development

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Features

### Customer Management
- Create, read, update, and delete customer records
- Search and filter customers
- Customer data validation
- Responsive web interface

### Infrastructure
- Serverless architecture for scalability
- DynamoDB for high-performance data storage
- Lambda functions for business logic
- API Gateway for RESTful endpoints
- CloudWatch for monitoring and logging

### Security
- IAM roles and policies for least privilege access
- API Gateway authentication
- Data encryption at rest and in transit

## API Endpoints

The system provides the following REST API endpoints:

- `GET /customers` - List all customers
- `GET /customers/{id}` - Get customer by ID
- `POST /customers` - Create new customer
- `PUT /customers/{id}` - Update customer
- `DELETE /customers/{id}` - Delete customer

## Cost Analysis

Detailed cost analysis is available in the `pricing/` directory:
- [Basic Cost Analysis](pricing/cost-analysis.md)
- [Comprehensive Cost Analysis](pricing/comprehensive-cost-analysis.md)

Estimated monthly costs:
- **Development**: $5-15/month
- **Production (low traffic)**: $20-50/month
- **Production (high traffic)**: $100-300/month

## Development

### JIRA Stories

Ready-to-use JIRA stories are available in [jira-stories-summary.md](jira-stories-summary.md), including:
- Epic: Customer Management System Development
- User stories for frontend and backend development
- Technical tasks for infrastructure setup
- Testing and deployment stories

### Testing

Run infrastructure tests:
```bash
cd cdk-app
npm test
```

Run frontend tests:
```bash
cd frontend
npm test
```

### Deployment

The project includes automated deployment configurations:
- CDK for infrastructure deployment
- Frontend can be deployed to S3 + CloudFront

## Documentation

- [Requirements](specs/requirements.md) - Functional and non-functional requirements
- [Design](specs/design.md) - System design and architecture
- [Tasks](specs/tasks.md) - Development tasks and milestones
- [Development Task](tasks/development-task.md) - Detailed development instructions
- [Specification Task](tasks/specification-task.md) - Requirements specification

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions or issues:
1. Check the documentation in the `specs/` directory
2. Review the JIRA stories for development guidance
3. Examine the cost analysis for deployment planning

## Quick Reference

### Useful Commands

```bash
# CDK commands
cdk diff          # Compare deployed stack with current state
cdk synth         # Emit the synthesized CloudFormation template
cdk deploy        # Deploy this stack to your default AWS account/region
cdk destroy       # Remove the stack from AWS

# Frontend commands
npm start         # Start development server
npm test          # Run tests
npm run build     # Build for production
```

### Environment Variables

Create a `.env` file in the frontend directory:
```
REACT_APP_API_URL=https://your-api-gateway-url.amazonaws.com/prod
```

---

Generated on: November 4, 2024
Project ID: customer-management-system-110420251429
