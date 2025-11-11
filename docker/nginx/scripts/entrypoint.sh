#!/bin/sh

#для сервера
mkdir -p /var/log/nginx

if [ -n "$NGINX_SERVER_NAME" ]; then
    sed -i "s/server_name localhost;/server_name $NGINX_SERVER_NAME;/" /etc/nginx/conf.d/default.conf
fi

nginx -t

exec nginx -g "daemon off;"
