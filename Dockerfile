ARG BLDPath
ARG NGXPath
FROM nginx:stable-alpine
COPY $(BLDPath) /usr/share/nginx/html
COPY $(NGXPath) /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]