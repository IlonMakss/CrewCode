// Load config first
const API_BASE = window.APP_CONFIG?.API_BASE_URL || "/api/v1";

console.log('Using API base:', API_BASE);

document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = this.querySelector('.auth-btn');
    const btnText = btn.querySelector('.btn-text');
    const btnLoader = btn.querySelector('.btn-loader');

    // Show loading state
    btnText.style.display = 'none';
    btnLoader.style.display = 'block';
    btn.disabled = true;

    try {
        console.log('Sending login request to:', `${API_BASE}/auth/login`);
        
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({email, password})
        });

        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response:', text);
            throw new Error('Сервер вернул некорректный ответ. Проверьте, запущен ли бэкенд.');
        }

        const data = await response.json();
        console.log('Login response:', data);

        if (response.ok) {
            // Save user data
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);

            showNotification('Вход выполнен успешно!', 'success');
            setTimeout(() => {
                window.location.href = 'profile.html';
            }, 1000);
        } else {
            throw new Error(data.error || 'Ошибка входа');
        }

    } catch (error) {
        console.error('Login error:', error);
        
        // More informative error message
        let errorMessage = error.message;
        if (error.name === 'SyntaxError') {
            errorMessage = 'Ошибка связи с сервером. Проверьте, запущен ли бэкенд на порту 8082.';
        } else if (error.message.includes('Failed to fetch')) {
            errorMessage = 'Не удалось подключиться к серверу. Проверьте подключение.';
        }
        
        showNotification(errorMessage, 'error');

        // Reset button state
        btnText.style.display = 'block';
        btnLoader.style.display = 'none';
        btn.disabled = false;
    }
});

function showNotification(message, type = 'info') {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check' : type === 'error' ? 'fa-exclamation-triangle' : 'fa-info'}"></i>
            ${message}
        </div>
    `;

    document.body.appendChild(notification);

    // Add notification styles if not exists
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 8px;
                color: white;
                font-weight: 500;
                z-index: 10000;
                transform: translateX(400px);
                opacity: 0;
                transition: all 0.3s ease;
                max-width: 400px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .notification.show {
                transform: translateX(0);
                opacity: 1;
            }
            .notification-success {
                background: #10b981;
                border-left: 4px solid #059669;
            }
            .notification-error {
                background: #ef4444;
                border-left: 4px solid #dc2626;
            }
            .notification-info {
                background: #3b82f6;
                border-left: 4px solid #2563eb;
            }
            .notification-warning {
                background: #f59e0b;
                border-left: 4px solid #d97706;
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .notification-content i {
                font-size: 16px;
            }
        `;
        document.head.appendChild(styles);
    }

    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);

    // Remove after delay
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

// Redirect if already logged in
document.addEventListener('DOMContentLoaded', function () {
    const user = localStorage.getItem('user');
    if (user) {
        window.location.href = 'profile.html';
    }
    
    // Add password visibility toggle
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        const toggle = document.createElement('span');
        toggle.innerHTML = '<i class="fas fa-eye"></i>';
        toggle.style.cssText = `
            position: absolute;
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            cursor: pointer;
            color: #6c757d;
            z-index: 10;
        `;
        
        passwordInput.parentNode.style.position = 'relative';
        passwordInput.parentNode.appendChild(toggle);
        
        toggle.addEventListener('click', function() {
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                toggle.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                passwordInput.type = 'password';
                toggle.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });
    }
});
