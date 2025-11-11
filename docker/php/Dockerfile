FROM php:8.3-fpm

RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    libzip-dev

RUN apt-get clean && rm -rf /var/lib/apt/lists/*

RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

RUN useradd -G www-data,root -u 1000 -d /home/wwwuser wwwuser
RUN mkdir -p /home/wwwuser/.composer && \
    chown -R wwwuser:wwwuser /home/wwwuser

WORKDIR /var/www/html

COPY php-core /var/www/html

COPY --chown=www-data:www-data php-core /var/www/html

RUN mkdir -p /var/www/html/public/uploads/avatars && \
    chown -R www-data:www-data /var/www/html/public/uploads && \
    chmod -R 755 /var/www/html/public/uploads

USER www-data

EXPOSE 9000
CMD ["php-fpm"]
