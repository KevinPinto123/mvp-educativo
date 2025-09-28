# Imagen base Node
FROM node:18-alpine

# Crea directorio de trabajo
WORKDIR /app

# Copia package.json del servidor
COPY package*.json ./
RUN npm install

# Copia package.json del cliente y construye
COPY client/package*.json ./client/
RUN cd client && npm install

# Copia todo el código
COPY . .

# Construye el cliente React
RUN cd client && npm run build

# La app debe escuchar en $PORT (Cloud Run lo inyecta)
ENV PORT=8080
ENV NODE_ENV=production

# Expone el puerto
EXPOSE 8080

# Comando por defecto
CMD ["npm", "start"]
