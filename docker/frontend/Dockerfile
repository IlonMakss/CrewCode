FROM nginx:alpine


COPY ./frontend/FrontendSite/ /usr/share/nginx/html/


COPY ./docker/frontend/nginx.conf /etc/nginx/conf.d/default.conf


RUN mkdir -p /var/log/nginx


EXPOSE 80


CMD ["nginx", "-g", "daemon off;"]
