# Use Node 20 (mediasoup requires >=20)
FROM node:20

WORKDIR /usr/src/app

# Install deps first (better layer caching)
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Expose (only if you later add an HTTP port for metrics)
EXPOSE 3001

# Start SFU (RPC over RabbitMQ)
CMD ["npm", "run", "dev"]
