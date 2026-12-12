# Etapa 1: compilar la aplicación Angular.
FROM node:22-alpine AS compilacion

WORKDIR /app

# Instalar las dependencias del proyecto.
COPY package.json package-lock.json ./
RUN npm ci

# Copiar el código y generar la compilación de producción.
COPY . .
RUN npm run build

# Etapa 2: servir la aplicación compilada con Nginx.
FROM nginx:stable-alpine AS produccion

# Configuración de rutas y conexión con la API.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Archivos públicos generados por Angular.
COPY --from=compilacion /app/dist/tablefamily/browser/ /usr/share/nginx/html/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]