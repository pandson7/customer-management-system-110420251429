import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class CustomerManagementStack110420251429 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // DynamoDB Table
    const customerTable = new dynamodb.Table(this, 'CustomerTable110420251429', {
      tableName: 'CustomerTable110420251429',
      partitionKey: { name: 'customerId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    // Enable auto scaling
    customerTable.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10
    });

    customerTable.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10
    });

    // Global Secondary Index for email
    customerTable.addGlobalSecondaryIndex({
      indexName: 'email-index',
      partitionKey: { name: 'email', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5
    });

    // Lambda execution role
    const lambdaRole = new iam.Role(this, 'LambdaRole110420251429', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole')
      ]
    });

    // Grant DynamoDB permissions
    customerTable.grantReadWriteData(lambdaRole);

    // Lambda function for CRUD operations
    const customerLambda = new lambda.Function(this, 'CustomerLambda110420251429', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, GetCommand, ScanCommand, UpdateCommand, DeleteCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { httpMethod, pathParameters, body, queryStringParameters } = event;
    
    switch (httpMethod) {
      case 'GET':
        if (pathParameters && pathParameters.id) {
          return await getCustomer(pathParameters.id, headers);
        } else if (queryStringParameters && queryStringParameters.search) {
          return await searchCustomers(queryStringParameters.search, headers);
        } else {
          return await getAllCustomers(headers);
        }
      
      case 'POST':
        return await createCustomer(JSON.parse(body), headers);
      
      case 'PUT':
        return await updateCustomer(pathParameters.id, JSON.parse(body), headers);
      
      case 'DELETE':
        return await deleteCustomer(pathParameters.id, headers);
      
      default:
        return {
          statusCode: 405,
          headers,
          body: JSON.stringify({ error: 'Method not allowed' })
        };
    }
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};

async function createCustomer(customer, headers) {
  const customerId = Date.now().toString();
  const now = new Date().toISOString();
  
  // Check for duplicate email
  try {
    const existingCustomer = await docClient.send(new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'email-index',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': customer.email }
    }));
    
    if (existingCustomer.Items && existingCustomer.Items.length > 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Customer with this email already exists' })
      };
    }
  } catch (error) {
    console.error('Error checking duplicate email:', error);
  }
  
  const newCustomer = {
    customerId,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    address: customer.address,
    registrationDate: now,
    createdAt: now,
    updatedAt: now
  };
  
  await docClient.send(new PutCommand({
    TableName: TABLE_NAME,
    Item: newCustomer
  }));
  
  return {
    statusCode: 201,
    headers,
    body: JSON.stringify(newCustomer)
  };
}

async function getCustomer(customerId, headers) {
  const result = await docClient.send(new GetCommand({
    TableName: TABLE_NAME,
    Key: { customerId }
  }));
  
  if (!result.Item) {
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Customer not found' })
    };
  }
  
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify(result.Item)
  };
}

async function getAllCustomers(headers) {
  const result = await docClient.send(new ScanCommand({
    TableName: TABLE_NAME
  }));
  
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify(result.Items || [])
  };
}

async function searchCustomers(searchTerm, headers) {
  const result = await docClient.send(new ScanCommand({
    TableName: TABLE_NAME,
    FilterExpression: 'contains(#name, :search) OR contains(email, :search)',
    ExpressionAttributeNames: { '#name': 'name' },
    ExpressionAttributeValues: { ':search': searchTerm }
  }));
  
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify(result.Items || [])
  };
}

async function updateCustomer(customerId, updates, headers) {
  const now = new Date().toISOString();
  
  try {
    const result = await docClient.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { customerId },
      UpdateExpression: 'SET #name = :name, email = :email, phone = :phone, address = :address, updatedAt = :updatedAt',
      ExpressionAttributeNames: { '#name': 'name' },
      ExpressionAttributeValues: {
        ':name': updates.name,
        ':email': updates.email,
        ':phone': updates.phone,
        ':address': updates.address,
        ':updatedAt': now
      },
      ReturnValues: 'ALL_NEW'
    }));
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result.Attributes)
    };
  } catch (error) {
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Customer not found' })
    };
  }
}

async function deleteCustomer(customerId, headers) {
  try {
    await docClient.send(new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { customerId },
      ConditionExpression: 'attribute_exists(customerId)'
    }));
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ message: 'Customer deleted successfully' })
    };
  } catch (error) {
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Customer not found' })
    };
  }
}
      `),
      environment: {
        TABLE_NAME: customerTable.tableName
      },
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30)
    });

    // API Gateway
    const api = new apigateway.RestApi(this, 'CustomerApi110420251429', {
      restApiName: 'Customer Management API',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization']
      }
    });

    const lambdaIntegration = new apigateway.LambdaIntegration(customerLambda);

    // API routes
    const customers = api.root.addResource('customers');
    customers.addMethod('GET', lambdaIntegration);
    customers.addMethod('POST', lambdaIntegration);

    const customer = customers.addResource('{id}');
    customer.addMethod('GET', lambdaIntegration);
    customer.addMethod('PUT', lambdaIntegration);
    customer.addMethod('DELETE', lambdaIntegration);

    // Output API URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Customer Management API URL'
    });
  }
}
