# Estagio 1: compila o Angular
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Estagio 2: Nginx serve os estaticos e faz proxy de /api
FROM nginx:alpine
RUN rm -rf /usr/share/nginx/html/*
COPY --from=build /app/dist /tmp/dist

# O caminho do dist mudou entre versoes do Angular:
#   Angular 16 e anteriores -> dist/<app>/
#   Angular 17 e posteriores -> dist/<app>/browser/
# Este passo resolve os dois casos sem precisar editar o Dockerfile.
RUN APPDIR="$(find /tmp/dist -mindepth 1 -maxdepth 1 -type d | head -n 1)"; \
    if [ -z "$APPDIR" ]; then echo "ERRO: build do Angular nao gerou nada em dist/"; exit 1; fi; \
    if [ -d "$APPDIR/browser" ]; then SRC="$APPDIR/browser"; else SRC="$APPDIR"; fi; \
    cp -r "$SRC"/. /usr/share/nginx/html/; \
    rm -rf /tmp/dist

COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
