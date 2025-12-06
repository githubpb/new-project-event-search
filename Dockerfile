# Node.js minimal image
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
# Copy source
COPY . .
RUN chmod +x /app/run_tests.sh
ENTRYPOINT ["sh"]
