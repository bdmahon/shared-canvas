# Small official Node.js image (Alpine Linux base)
FROM node:22-alpine
WORKDIR /app

# Copy only package.json first so Docker can cache the npm install layer:
# rebuilding after a code change won't re-download dependencies.
COPY package.json ./
RUN npm install --omit=dev

# Now copy the app code
COPY server.js ./

# Run as the non-root "node" user that the image provides
USER node
EXPOSE 3000
CMD ["node", "server.js"]
