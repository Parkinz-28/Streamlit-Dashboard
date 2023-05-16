FROM nginx:stable-alpine

COPY ./build /usr/share/nginx/html
COPY ./nginx.conf /etc/nginx/conf.d/default.conf

RUN adduser -D myuser \
    && chown -R myuser /usr/share/nginx/html \
    && chown -R myuser /var/cache/nginx \
    && chmod -R 755 /usr/share/nginx/html \
    && chmod -R 755 /var/cache/nginx

USER myuser

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
