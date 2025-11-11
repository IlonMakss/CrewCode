// notifications.js - ПОЛНЫЙ файл с исправлениями для выхода
class NotificationSystem {
    constructor() {
        this.currentVideo = null;
        this.videoAttempts = 0;
        this.maxVideoAttempts = 2;
        this.init();
    }

    init() {
        this.addStyles();
        this.setupDevelopmentLinks();
    }

    addStyles() {
        const styles = `
            .dev-notification {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.95);
                color: white;
                padding: 25px;
                border-radius: 20px;
                box-shadow: 0 25px 50px rgba(0,0,0,0.7);
                z-index: 10000;
                text-align: center;
                max-width: 850px;
                width: 95%;
                max-height: 95vh;
                animation: notificationSlideIn 0.5s ease-out;
                border: 2px solid #667eea;
                backdrop-filter: blur(10px);
            }

            .dev-notification-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.92);
                z-index: 9999;
                animation: overlayFadeIn 0.4s ease-out;
                backdrop-filter: blur(8px);
            }

            .dev-notification h3 {
                margin: 0 0 15px 0;
                font-size: 28px;
                font-weight: 700;
                color: white;
                text-shadow: 0 2px 10px rgba(0,0,0,0.5);
            }

            .dev-notification p {
                margin: 0 0 25px 0;
                font-size: 17px;
                line-height: 1.6;
                opacity: 0.9;
                color: #e0e0e0;
            }

            .dev-notification-close {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border: none;
                color: white;
                padding: 14px 35px;
                border-radius: 50px;
                cursor: pointer;
                font-size: 16px;
                font-weight: 600;
                transition: all 0.3s ease;
                margin-top: 20px;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
            }

            .dev-notification-close:hover {
                transform: translateY(-3px);
                box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
            }

            .video-container {
                width: 100%;
                max-width: 750px;
                margin: 0 auto;
                border-radius: 12px;
                overflow: hidden;
                background: #000;
                position: relative;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                min-height: 300px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .dev-video {
                width: 100%;
                height: auto;
                max-height: 65vh;
                display: block;
                border-radius: 8px;
                background: #000;
            }

            .video-loading {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                color: white;
                font-size: 18px;
                background: rgba(0,0,0,0.8);
                padding: 15px 25px;
                border-radius: 10px;
                z-index: 2;
            }

            .video-error {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                color: #ff6b6b;
                font-size: 18px;
                text-align: center;
                padding: 25px;
                background: rgba(0,0,0,0.9);
                border-radius: 10px;
                z-index: 2;
                border: 1px solid #ff6b6b;
                width: 80%;
            }

            .video-fallback {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                color: white;
                font-size: 20px;
                text-align: center;
                padding: 30px;
                background: rgba(102, 126, 234, 0.9);
                border-radius: 15px;
                z-index: 2;
                width: 80%;
            }

            .sound-notice {
                position: absolute;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(102, 126, 234, 0.9);
                color: white;
                padding: 10px 20px;
                border-radius: 25px;
                font-size: 14px;
                z-index: 3;
                animation: pulseNotice 2s infinite;
            }

            .retry-button {
                background: rgba(255,255,255,0.2);
                border: 1px solid rgba(255,255,255,0.3);
                color: white;
                padding: 8px 16px;
                border-radius: 20px;
                cursor: pointer;
                font-size: 14px;
                margin-top: 10px;
                transition: all 0.3s ease;
            }

            .retry-button:hover {
                background: rgba(255,255,255,0.3);
            }

            @keyframes notificationSlideIn {
                0% {
                    opacity: 0;
                    transform: translate(-50%, -60%) scale(0.9);
                }
                100% {
                    opacity: 1;
                    transform: translate(-50%, -50%) scale(1);
                }
            }

            @keyframes overlayFadeIn {
                0% {
                    opacity: 0;
                }
                100% {
                    opacity: 1;
                }
            }

            @keyframes pulseNotice {
                0%, 100% {
                    opacity: 0.9;
                    transform: translateX(-50%) scale(1);
                }
                50% {
                    opacity: 1;
                    transform: translateX(-50%) scale(1.05);
                }
            }

            .notification-exit {
                animation: notificationSlideOut 0.3s ease-in forwards;
            }

            @keyframes notificationSlideOut {
                0% {
                    opacity: 1;
                    transform: translate(-50%, -50%) scale(1);
                }
                100% {
                    opacity: 0;
                    transform: translate(-50%, -60%) scale(0.9);
                }
            }

            .overlay-exit {
                animation: overlayFadeOut 0.3s ease-in forwards;
            }

            @keyframes overlayFadeOut {
                0% {
                    opacity: 1;
                }
                100% {
                    opacity: 0;
                }
            }

            @media (max-width: 768px) {
                .dev-notification {
                    padding: 20px;
                    width: 98%;
                    max-width: 98%;
                }
                
                .dev-notification h3 {
                    font-size: 24px;
                }
                
                .dev-notification p {
                    font-size: 16px;
                }
                
                .video-container {
                    max-width: 100%;
                    min-height: 250px;
                }
                
                .dev-video {
                    max-height: 50vh;
                }
            }
        `;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }

    showDevelopmentNotification(title = 'Страница в разработке', message = 'Мы активно работаем над этой функцией. Скоро она будет доступна!') {
        const overlay = document.createElement('div');
        overlay.className = 'dev-notification-overlay';

        const notification = document.createElement('div');
        notification.className = 'dev-notification';
        notification.innerHTML = `
            <h3>${title}</h3>
            <p>${message}</p>
            <div class="video-container">
                <video class="dev-video" controls playsinline preload="metadata">
                    <source src="/uploads/video/document_5429484947347899926.mp4" type="video/mp4">
                    Ваш браузер не поддерживает видео.
                </video>
                <div class="video-loading">Загрузка видео...</div>
                <div class="video-error" style="display: none;">
                    Проблема с воспроизведением видео<br>
                    <small>Попробуйте использовать другой браузер или обновите страницу</small>
                    <br><button class="retry-button">Попробовать снова</button>
                </div>
                <div class="video-fallback" style="display: none;">
                    Раздел в разработке!<br>
                    <small>Мы активно работаем над этой функцией</small>
                </div>
                <div class="sound-notice" style="display: none;">Звук включен</div>
            </div>
            <button class="dev-notification-close">Закрыть</button>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(notification);

        const videoElement = notification.querySelector('.dev-video');
        const loadingElement = notification.querySelector('.video-loading');
        const errorElement = notification.querySelector('.video-error');
        const fallbackElement = notification.querySelector('.video-fallback');
        const soundNotice = notification.querySelector('.sound-notice');
        const retryButton = errorElement.querySelector('.retry-button');

        this.currentVideo = videoElement;
        this.videoAttempts = 0;

        const closeNotification = () => {
            if (this.currentVideo) {
                this.currentVideo.pause();
                this.currentVideo.currentTime = 0;
                this.currentVideo = null;
            }

            notification.classList.add('notification-exit');
            overlay.classList.add('overlay-exit');
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
                document.removeEventListener('keydown', escHandler);
            }, 300);
        };

        const showFallback = () => {
            videoElement.style.display = 'none';
            loadingElement.style.display = 'none';
            errorElement.style.display = 'none';
            fallbackElement.style.display = 'block';
        };

        const showError = () => {
            videoElement.style.display = 'none';
            loadingElement.style.display = 'none';
            errorElement.style.display = 'block';
            fallbackElement.style.display = 'none';
        };

        const showVideo = () => {
            videoElement.style.display = 'block';
            loadingElement.style.display = 'none';
            errorElement.style.display = 'none';
            fallbackElement.style.display = 'none';
        };

        const retryVideo = () => {
            this.videoAttempts++;
            if (this.videoAttempts >= this.maxVideoAttempts) {
                showFallback();
                return;
            }

            showVideo();
            loadingElement.style.display = 'block';

            videoElement.load();

            setTimeout(() => {
                this.attemptAutoPlayWithSound(videoElement, soundNotice, showError);
            }, 1000);
        };

        videoElement.addEventListener('loadeddata', () => {
            console.log('Видео загружено, пытаемся запустить...');
            this.attemptAutoPlayWithSound(videoElement, soundNotice, showError);
        });

        videoElement.addEventListener('canplay', () => {
            loadingElement.style.display = 'none';
            showVideo();
        });

        videoElement.addEventListener('error', (e) => {
            console.error('Ошибка видео:', e);
            showError();
        });

        videoElement.addEventListener('stalled', () => {
            console.log('Видео остановилось, пытаемся восстановить...');
            retryVideo();
        });

        videoElement.addEventListener('volumechange', () => {
            if (videoElement.muted) {
                soundNotice.style.display = 'none';
            } else {
                soundNotice.style.display = 'block';
            }
        });

        retryButton.addEventListener('click', retryVideo);

        const closeBtn = notification.querySelector('.dev-notification-close');
        closeBtn.addEventListener('click', closeNotification);
        overlay.addEventListener('click', closeNotification);

        notification.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        const escHandler = (e) => {
            if (e.key === 'Escape') {
                closeNotification();
            }
        };
        document.addEventListener('keydown', escHandler);

        setTimeout(() => {
            if (loadingElement.style.display !== 'none') {
                console.log('Таймаут загрузки видео');
                showFallback();
            }
        }, 5000);
    }

    attemptAutoPlayWithSound(videoElement, soundNotice, errorCallback) {
        videoElement.muted = true;
        
        const playPromise = videoElement.play();
        
        if (playPromise !== undefined) {
            playPromise.then(() => {
                console.log('Видео запущено (без звука)');

                setTimeout(() => {
                    videoElement.muted = false;
                    soundNotice.style.display = 'block';
                    console.log('Звук включен');
                }, 1000);
                
            }).catch(error => {
                console.log('Автовоспроизведение заблокировано:', error);
                
                const clickMessage = document.createElement('div');
                clickMessage.className = 'video-error';
                clickMessage.style.background = 'rgba(102, 126, 234, 0.9)';
                clickMessage.innerHTML = 'Нажмите на видео для запуска';
                videoElement.parentElement.appendChild(clickMessage);
                
                videoElement.addEventListener('click', function onClick() {
                    videoElement.play().then(() => {
                        videoElement.muted = false;
                        soundNotice.style.display = 'block';
                        clickMessage.style.display = 'none';
                    }).catch(e => {
                        console.log('Ошибка при ручном запуске:', e);
                        errorCallback();
                    });
                    videoElement.removeEventListener('click', onClick);
                }, { once: true });
            });
        }
    }

    setupDevelopmentLinks() {
        const developmentPages = [
            '/about',
            '/contact', 
            '/pricing',
            '/projects',
            '/developers'
        ];

        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            
            // ВАЖНОЕ ИСПРАВЛЕНИЕ: проверяем, является ли это кнопкой выхода
            if (link && (link.classList.contains('logout-btn') || link.id === 'logoutBtn' || link.closest('.logout-btn'))) {
                console.log('Уведомления: разрешен переход для выхода из системы');
                // НЕ вызываем preventDefault и НЕ блокируем событие
                // Позволяем нормальному обработчику в av.js сработать
                return;
            }

            // ВАЖНОЕ ИСПРАВЛЕНИЕ: разрешаем все ссылки на страницы авторизации
            if (link && (link.href.includes('/login') || link.href.includes('/register') || link.href.includes('/profile') || link.href.includes('/admin') || link.href.includes('/settings'))) {
                console.log('Уведомления: разрешен переход для страниц авторизации');
                return;
            }

            if (link && link.href) {
                const href = link.getAttribute('href');
                
                const isDevelopmentPage = developmentPages.some(page => 
                    href === page || 
                    href.startsWith(page + '/') ||
                    href === page + '.html' ||
                    href.startsWith(page + '.html')
                );
                
                const isEmptyHash = href === '#';
                const isOtherHash = href.startsWith('#') && 
                                   href !== '#how-it-works' && 
                                   href !== '#video-section' &&
                                   href !== '#features';
                
                if (isDevelopmentPage || isEmptyHash || isOtherHash) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                    
                    console.log('Уведомления: блокировка перехода по ссылке:', href);
                    
                    let title = 'Страница в разработке';
                    let message = 'Мы активно работаем над этой функцией. Скоро она будет доступна!';
                    
                    if (href === '/projects' || href.startsWith('/projects')) {
                        title = 'Каталог проектов';
                        message = 'Раздел с проектами находится в активной разработке. Здесь вы сможете находить интересные задачи и предлагать свои решения.';
                    } else if (href === '/developers' || href.startsWith('/developers')) {
                        title = 'Каталог разработчиков';
                        message = 'Раздел с разработчиками скоро будет доступен! Вы сможете находить талантливых специалистов для своих проектов.';
                    } else if (href === '/about' || href.startsWith('/about')) {
                        title = 'О нас';
                        message = 'Страница с информацией о нашей компании и команде находится в разработке.';
                    } else if (href === '/contact' || href.startsWith('/contact')) {
                        title = 'Контакты';
                        message = 'Раздел с контактной информацией скоро будет доступен.';
                    } else if (href === '/pricing' || href.startsWith('/pricing')) {
                        title = 'Тарифы';
                        message = 'Информация о тарифах и ценах находится в разработке.';
                    } else if (href === '#') {
                        title = 'Функция в разработке';
                        message = 'Эта функция находится в активной разработке и скоро будет доступна.';
                    }
                    
                    this.showDevelopmentNotification(title, message);
                    
                    return false;
                }
            }
        }, true);
    }
}

// Инициализация системы уведомлений
document.addEventListener('DOMContentLoaded', function() {
    new NotificationSystem();
});
