FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev=false
COPY . .
RUN chmod +x /app/entrypoint.sh
EXPOSE 4000
CMD ["/app/entrypoint.sh"]
