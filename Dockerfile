# Use official Node LTS
FROM node:20-alpine

# Set working dir
WORKDIR /usr/src/app

# Copy package.json & install deps
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Default command
CMD ["npm", "run", "start"]
