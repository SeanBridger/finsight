#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "🧹 Tearing down billable FinSight resources..."
cd "$SCRIPT_DIR/../infra"

REGION="us-east-1"

echo "💰 Destroying billable stacks (Endpoints, Compute, Frontend, Monitoring)..."
npx cdk destroy FinsightEndpoints FinsightCompute FinsightFrontend FinsightMonitoring --force

echo ""
echo "🧹 Cleaning up orphaned CloudWatch log groups..."
for prefix in "/aws/lambda/Finsight" "/ecs/finsight"; do
  for lg in $(aws logs describe-log-groups \
    --region "$REGION" \
    --log-group-name-prefix "$prefix" \
    --query 'logGroups[*].logGroupName' \
    --output text 2>/dev/null); do
    echo "   Deleting: $lg"
    aws logs delete-log-group --region "$REGION" --log-group-name "$lg"
  done
done
echo "   ✅ Log groups cleaned"

echo ""
echo "⚠️  Data, Networking, Guardrail, and KnowledgeBase stacks are NOT destroyed (free/pennies)."
echo "   To destroy everything: npx cdk destroy --all --force"

echo ""
echo "🔍 Running post-teardown verification..."
"$SCRIPT_DIR/verify-teardown.sh"
