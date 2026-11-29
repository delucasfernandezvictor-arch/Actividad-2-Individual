#!/usr/bin/env bash
# Publica la build en un bucket S3 configurado como sitio web estático.
# Funciona contra LocalStack (AWS_ENDPOINT_URL) o contra AWS real (sin endpoint).
set -euo pipefail

BUCKET="${S3_BUCKET:-logitrack-express}"
SITE_DIR="${SITE_DIR:-/site}"
REGION="${AWS_DEFAULT_REGION:-eu-west-1}"

echo ">> Endpoint: ${AWS_ENDPOINT_URL:-AWS real} | bucket: ${BUCKET} | región: ${REGION}"

if ! aws s3api head-bucket --bucket "$BUCKET" 2>/dev/null; then
  echo ">> Creando bucket ${BUCKET}"
  aws s3api create-bucket --bucket "$BUCKET" --region "$REGION" \
    --create-bucket-configuration LocationConstraint="$REGION" >/dev/null
fi

echo ">> Activando alojamiento web estático (index y error -> index.html, para el router de la SPA)"
aws s3 website "s3://${BUCKET}" --index-document index.html --error-document index.html

echo ">> Política de lectura pública"
aws s3api put-bucket-policy --bucket "$BUCKET" --policy "{
  \"Version\": \"2012-10-17\",
  \"Statement\": [{
    \"Sid\": \"PublicRead\", \"Effect\": \"Allow\", \"Principal\": \"*\",
    \"Action\": \"s3:GetObject\", \"Resource\": \"arn:aws:s3:::${BUCKET}/*\"
  }]
}"

echo ">> Sincronizando ${SITE_DIR} -> s3://${BUCKET}"
aws s3 sync "$SITE_DIR" "s3://${BUCKET}" --delete --no-progress \
  --exclude index.html --cache-control "public, max-age=31536000, immutable"
aws s3 cp "${SITE_DIR}/index.html" "s3://${BUCKET}/index.html" --cache-control "no-cache" --no-progress

echo ">> Objetos publicados: $(aws s3 ls "s3://${BUCKET}" --recursive | wc -l)"
if [ -n "${AWS_ENDPOINT_URL:-}" ]; then
  echo ">> Web: http://${BUCKET}.s3-website.localhost.localstack.cloud:4566/"
fi
