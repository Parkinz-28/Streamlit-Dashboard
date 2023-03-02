ARG BuildPath
FROM nginx:stable-alpine
COPY $(BuildPath)/ /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]