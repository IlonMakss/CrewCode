#!/bin/bash
#для сервера
echo " CrewCode"

echo "Останавливаем старые туннели..."
ssh cloudproxy "pkill -f '28080' || true; pkill -f '28081' || true; pkill -f '28082' || true; pkill -f '28084' || true"

sleep 3

echo "Запускаем туннели..."
echo "Фронтенд (8083) -> 28080"
echo "phpMyAdmin (8080) -> 28081" 
echo "Бэкенд API (8082) -> 28082"
echo "Рекомендации (8084) -> 28084"

ssh -N -f -R 28080:localhost:8083 -R 28081:localhost:8080 -R 28082:localhost:8082 -R 28084:localhost:8084 cloudproxy

if [ $? -eq 0 ]; then
    echo "Туннели запущены"
    echo ""
    echo "Доступные:"
    echo "   • Сайт: http://interactive-kuban.online"
    echo "   • phpMyAdmin: http://db.interactive-kuban.online" 
    echo "   • API: http://interactive-kuban.online/api/"
    echo "   • Рекомендации: http://interactive-kuban.online/api/recommendations/"
else
    echo "Ошибка запуска туннелей"
    exit 1
fi
