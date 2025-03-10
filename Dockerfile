ARG ACRREG
FROM $ACRREG/ubi9/nginx-124:9.5-1741070412
USER root
COPY ./build /usr/share/nginx/html
COPY ./nginx.conf /opt/app-root/etc/nginx.d/default.conf
RUN mkdir -p /var/lib/nginx/tmp/client_body /var/log/nginx \
    && touch /var/log/nginx/error.log \
    && chown -R nginx /var/lib/nginx  /usr/share/nginx/html  \
    && chown -R nginx /var/log/nginx /opt/app-root/etc/nginx.d/default.conf \
    && chown -R nginx /run/ \
    && chmod -R 755 /var/lib/nginx /var/log/nginx /usr/share/nginx/html \
    && chown -R nginx /opt/app-root/src && chmod -R 755 /opt/app-root/src
EXPOSE 8443
EXPOSE 8080
USER nginx
CMD ["nginx", "-g", "daemon off;"]