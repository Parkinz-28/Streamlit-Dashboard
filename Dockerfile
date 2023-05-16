FROM nginx:stable-alpine
COPY ./build /usr/share/nginx/html 
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
RUN groupadd -r mygroup && useradd -r -g mygroup myuser && chown -R myuser:mygroup /usr/share/nginx/html
USER myuser
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]