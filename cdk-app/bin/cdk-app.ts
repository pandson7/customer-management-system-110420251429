#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { CustomerManagementStack110420251429 } from '../lib/cdk-app-stack';

const app = new cdk.App();
new CustomerManagementStack110420251429(app, 'CustomerManagementStack110420251429', {
  env: { 
    account: process.env.CDK_DEFAULT_ACCOUNT, 
    region: process.env.CDK_DEFAULT_REGION 
  },
});
