#!/usr/bin/env bash
# Exports the EC2 configuration of one instance into ./aws-export/<name>/
# Usage: ./export-aws-config.sh <instance-id> <region> <project-name>
# Example: ./export-aws-config.sh i-0f1518ea0fb4c0983 eu-north-1 quickgpt

set -euo pipefail

INSTANCE_ID="${1:?instance id required, e.g. i-0abc...}"
REGION="${2:?region required, e.g. eu-north-1}"
NAME="${3:?project name required, e.g. quickgpt}"

OUT="aws-export/${NAME}"
mkdir -p "$OUT"

echo "1/6 Instance details"
aws ec2 describe-instances --region "$REGION" --instance-ids "$INSTANCE_ID" \
  --query 'Reservations[0].Instances[0]' --output json > "$OUT/instance.json"

echo "2/6 Security groups"
SG_IDS=$(aws ec2 describe-instances --region "$REGION" --instance-ids "$INSTANCE_ID" \
  --query 'Reservations[0].Instances[0].SecurityGroups[].GroupId' --output text)
# shellcheck disable=SC2086
aws ec2 describe-security-groups --region "$REGION" --group-ids $SG_IDS \
  --output json > "$OUT/security-groups.json"

echo "3/6 Storage volumes"
aws ec2 describe-volumes --region "$REGION" \
  --filters "Name=attachment.instance-id,Values=$INSTANCE_ID" \
  --output json > "$OUT/volumes.json"

echo "4/6 Elastic IP (empty if none)"
aws ec2 describe-addresses --region "$REGION" \
  --filters "Name=instance-id,Values=$INSTANCE_ID" \
  --output json > "$OUT/elastic-ip.json"

echo "5/6 Launch-template style export (reusable instance config)"
aws ec2 get-launch-template-data --region "$REGION" --instance-id "$INSTANCE_ID" \
  --query 'LaunchTemplateData' --output json > "$OUT/launch-template-data.json"

echo "6/6 Redacting sensitive values"
# Remove user-data (may contain secrets) and key name, mask 12-digit account IDs
for f in "$OUT"/*.json; do
  sed -E -i.bak \
    -e 's/"UserData": *"[^"]*"/"UserData": "REDACTED"/' \
    -e 's/"KeyName": *"[^"]*"/"KeyName": "REDACTED"/' \
    -e 's/[0-9]{12}/123456789012/g' \
    "$f"
  rm -f "$f.bak"
done

cat > "$OUT/SUMMARY.md" <<EOF
# ${NAME} - EC2 export
- Region: ${REGION}
- Exported: $(date -u +"%Y-%m-%d %H:%M UTC")
- Files: instance.json, security-groups.json, volumes.json, elastic-ip.json, launch-template-data.json
- Redacted: account IDs, key pair name, user-data
EOF

echo
echo "Done. Review everything in $OUT/ BEFORE sharing."
echo "Check for leftovers:  grep -rniE 'secret|password|token|AKIA' $OUT/"
