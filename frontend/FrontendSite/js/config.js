// Configuration for API endpoints
(function() {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const port = window.location.port;
    
    // Определяем базовый URL для API
    let API_BASE_URL;
    
    if (hostname === 'interactive-kuban.online') {
        // В продакшене используем относительный путь через nginx прокси
        API_BASE_URL = '/api/v1';
    } else if (hostname === 'localhost' || hostname === '127.0.0.1') {
        // В разработке используем абсолютный путь к бэкенду на порту 8082
        API_BASE_URL = 'http://localhost:8082/api/v1';
    } else {
        // По умолчанию относительный путь
        API_BASE_URL = '/api/v1';
    }
    
    window.APP_CONFIG = {
        API_BASE_URL: API_BASE_URL,
        IS_PRODUCTION: hostname === 'interactive-kuban.online',
        IS_DEVELOPMENT: hostname === 'localhost' || hostname === '127.0.0.1'
    };

    console.log('App Config:', window.APP_CONFIG);
    console.log('Current hostname:', hostname);
    console.log('Current port:', port);
    console.log('Using API base:', API_BASE_URL);
})();
