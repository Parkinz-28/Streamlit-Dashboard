ARG ACRREG
FROM $ACRREG/nginx:stable
 
COPY ./build /usr/share/nginx/html
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
 
RUN adduser --system --uid 1000 myuser \
    && chown -R myuser /usr/share/nginx/html \
    && chown -R myuser /var
 
RUN chmod -R 755 /usr/share/nginx/html && \
    chmod -R 700 /var
 
RUN touch /var/run/nginx.pid && \
    chown myuser /var/run/nginx.pid
 
RUN apt-get update && apt-get upgrade
 
USER myuser
 
EXPOSE 8443
EXPOSE 3000
 
CMD ["nginx", "-g", "daemon off;"]
 