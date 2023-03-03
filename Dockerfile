ARG BuildPath
ARG NginxPath
FROM nginx:stable-alpine
COPY $(BuildPath) /usr/share/nginx/html
COPY $(NginxPath) /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]