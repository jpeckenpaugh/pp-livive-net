FROM nginx:alpine

WORKDIR /usr/share/nginx/html

COPY index.html CNAME ./
COPY assets ./assets
COPY css ./css
COPY data ./data
COPY src ./src
COPY vendor ./vendor

EXPOSE 80
