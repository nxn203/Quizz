FROM node:22-bookworm-slim
WORKDIR /app
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/src ./src
RUN mkdir -p /app/data
EXPOSE 3001
CMD ["npm", "start"]
