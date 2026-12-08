FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
COPY index.js ./

EXPOSE 4000

CMD ["node", "index.js"]
