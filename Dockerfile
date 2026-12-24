# Stage 1: Build the Vite app
FROM node:20-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Stage 2: Serve with NGINX
FROM nginx:stable-alpine

# Remove default static files
RUN rm -rf /usr/share/nginx/html/*

# Copy Vite dist output
COPY --from=build /app/dist /usr/share/nginx/html

# Optional: Add custom nginx config (e.g., for SPA routing)
# COPY nginx.conf /etc/nginx/nginx.conf

# Expose Vite production port (default 5173 as per your request)
EXPOSE 5173

# Change NGINX default port to 5173
RUN sed -i 's/80;/5173;/' /etc/nginx/conf.d/default.conf

CMD ["nginx", "-g", "daemon off;"]