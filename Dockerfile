# Use Node.js 22 LTS
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files first for better layer caching
COPY package*.json ./

# Install production dependencies
RUN npm install --omit=dev

# Copy application source
COPY . .

# Set environment
ENV NODE_ENV=production

# Expose the application port
EXPOSE 3102

# Start the application
CMD ["node", "--env-file=.env" ,"proxy.js"]