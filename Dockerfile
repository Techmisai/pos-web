# ---------- BUILD STAGE ----------
FROM node:20-alpine AS builder

WORKDIR /app

# allow build-time API base injection
ARG VITE_API_BASE=/api
ENV VITE_API_BASE=$VITE_API_BASE

# install deps
COPY package*.json ./
RUN npm ci

# copy source
COPY . .

# build vite app
RUN npm run build



# ---------- RUNTIME STAGE ----------
FROM nginx:alpine

# copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

# nginx config (SPA + API reverse proxy)
RUN printf 'server { \
  listen 80; \
  client_max_body_size 20M; \

  # -------- API -------- \
  location /api/ { \
    proxy_pass http://backend:3000/; \
    proxy_http_version 1.1; \
    proxy_set_header Upgrade $http_upgrade; \
    proxy_set_header Connection "upgrade"; \
    proxy_set_header Host $host; \
    proxy_set_header X-Real-IP $remote_addr; \
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; \
    proxy_set_header X-Forwarded-Proto $scheme; \
  } \

  # -------- SPA -------- \
  location / { \
    root /usr/share/nginx/html; \
    index index.html; \
    try_files $uri /index.html; \
  } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
