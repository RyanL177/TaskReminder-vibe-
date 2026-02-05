FROM node:18-alpine

WORKDIR /app

COPY package-api.json package.json
RUN npm install

COPY server.js .

RUN mkdir -p /data

EXPOSE 3000

CMD ["node", "server.js"]
