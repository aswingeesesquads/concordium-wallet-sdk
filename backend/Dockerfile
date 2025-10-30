# Use Node 18 LTS for compatibility with Concordium SDKs
FROM node:18-bullseye

# Create app directory
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci || npm install

# Copy source
COPY . .

# Environment
ENV NODE_ENV=production \
    PORT=3001 \
    FRONTEND_URL=http://localhost:5173

# Expose port
EXPOSE 3001

# Start server
CMD ["node", "server-working.js"]

