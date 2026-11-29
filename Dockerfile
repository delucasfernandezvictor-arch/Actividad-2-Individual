# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# LogiTrack Express · imagen multi-stage
#   build     -> compila la app Ionic/Angular (www/)
#   runtime   -> nginx sirviendo la SPA (imagen final ~50 MB, sin Node)
#   s3-deploy -> AWS CLI que publica www/ en el bucket S3 emulado (LocalStack)
# ---------------------------------------------------------------------------

FROM node:24-alpine AS build
WORKDIR /app
# Primero solo los manifiestos: la capa de dependencias se cachea entre builds
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

FROM nginx:1.27-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/www /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

FROM amazon/aws-cli:2.27.0 AS s3-deploy
COPY --from=build /app/www /site
COPY docker/deploy-s3.sh /deploy-s3.sh
ENTRYPOINT ["/bin/bash", "/deploy-s3.sh"]
