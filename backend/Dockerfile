FROM node:20

WORKDIR /app

# Install dependencies first for caching
COPY package*.json ./
RUN npm install

# Copy source code and prisma schema
COPY . .

# Generate Prisma Client
RUN npx prisma generate

EXPOSE 5001

# Using standard start script for production
CMD ["npm", "start"]
