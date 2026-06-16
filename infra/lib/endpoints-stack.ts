import * as cdk from 'aws-cdk-lib/core';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';
import { CONFIG } from './config';

interface EndpointsStackProps extends cdk.StackProps {
  vpc: ec2.Vpc;
}

// Interface (PrivateLink) endpoints — billed ~$0.01/hr each when idle.
// Separated from NetworkingStack so they can be destroyed on teardown and
// properly recreated on the next deploy without CloudFormation drift.
export class EndpointsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: EndpointsStackProps) {
    super(scope, id, props);

    const { vpc } = props;
    const privateSubnets = { subnetType: ec2.SubnetType.PRIVATE_ISOLATED };

    new ec2.InterfaceVpcEndpoint(this, 'EcrDockerEndpoint', {
      vpc,
      service: ec2.InterfaceVpcEndpointAwsService.ECR_DOCKER,
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });

    new ec2.InterfaceVpcEndpoint(this, 'EcrApiEndpoint', {
      vpc,
      service: ec2.InterfaceVpcEndpointAwsService.ECR,
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });

    new ec2.InterfaceVpcEndpoint(this, 'BedrockRuntimeEndpoint', {
      vpc,
      service: ec2.InterfaceVpcEndpointAwsService.BEDROCK_RUNTIME,
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });

    new ec2.InterfaceVpcEndpoint(this, 'BedrockAgentRuntimeEndpoint', {
      vpc,
      service: new ec2.InterfaceVpcEndpointService(
        `com.amazonaws.${CONFIG.region}.bedrock-agent-runtime`, 443
      ),
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });

    new ec2.InterfaceVpcEndpoint(this, 'BedrockAgentEndpoint', {
      vpc,
      service: new ec2.InterfaceVpcEndpointService(
        `com.amazonaws.${CONFIG.region}.bedrock-agent`, 443
      ),
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });

    new ec2.InterfaceVpcEndpoint(this, 'CloudWatchLogsEndpoint', {
      vpc,
      service: ec2.InterfaceVpcEndpointAwsService.CLOUDWATCH_LOGS,
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });

    new ec2.InterfaceVpcEndpoint(this, 'CloudWatchMonitoringEndpoint', {
      vpc,
      service: ec2.InterfaceVpcEndpointAwsService.CLOUDWATCH_MONITORING,
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });

    new ec2.InterfaceVpcEndpoint(this, 'LambdaEndpoint', {
      vpc,
      service: ec2.InterfaceVpcEndpointAwsService.LAMBDA,
      privateDnsEnabled: true,
      subnets: privateSubnets,
    });
  }
}
