# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
RUN apk add --no-cache git
WORKDIR /app/folio-web

ARG FOLIO_UI_REF=1b192ab1f60a46a8a96cc1adf1deb918196c8135440639b156396f284c5857d9

# The site consumes the sibling library via file:../folio/packages/ui.
RUN git clone https://github.com/goodmeow/folio-ui.git ../folio \
    && cd ../folio \
    && git checkout --detach "$FOLIO_UI_REF" \
    && npm ci \
    && npm run build

COPY package.json package-lock.json ./
RUN npm ci
COPY . .

ARG GOOGLE_SITE_VERIFICATION=""
ENV GOOGLE_SITE_VERIFICATION=$GOOGLE_SITE_VERIFICATION
RUN npm run build

FROM nginx:alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/folio-web/dist /usr/share/nginx/html
EXPOSE 80
