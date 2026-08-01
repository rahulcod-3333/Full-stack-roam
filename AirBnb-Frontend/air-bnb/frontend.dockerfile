# ==========================================
# Stage 1: Build the React application
# ==========================================
FROM node:22-alpine AS build

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json first to leverage Docker cache
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application files
COPY . .

# Build the app for production
# NOTE: If you are using Create React App instead of Vite, change this to 'npm run build'
RUN npm run build

# ==========================================
# Stage 2: Serve the application using Nginx
# ==========================================
FROM nginx:alpine

# Copy the built assets from the build stage
# NOTE: If using Create React App, change '/app/dist' to '/app/build'
COPY --from=build /app/dist /usr/share/nginx/html

# Copy our custom Nginx configuration file
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 to the outside world
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]