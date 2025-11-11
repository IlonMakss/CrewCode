// Load config first
const API_BASE = window.APP_CONFIG?.API_BASE_URL || "/api/v1";

console.log('Using API base:', API_BASE);

document.addEventListener('DOMContentLoaded', function () {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Load user data
    loadFreshUserData(user.id);
    setupTabNavigation();
    setupUserMenu();
    setupProfileEditing();
    setupSkillsManagement();
    setupProjectsManagement();
    setupAvatarUpload();
    setupLogout();

    // Show admin panel link if user is admin
    if (user.role === 1) {
        document.getElementById('adminPanelLink').style.display = 'block';
    }
});

async function loadFreshUserData(userId) {
    try {
        const token = localStorage.getItem('token');
        console.log('Loading user data from:', `${API_BASE}/user/${userId}`);
        
        const response = await fetch(`${API_BASE}/user/${userId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response:', text);
            throw new Error('Сервер вернул некорректный ответ');
        }

        if (response.ok) {
            const freshUser = await response.json();
            console.log('Fresh user data:', freshUser);
            
            // Update localStorage
            localStorage.setItem('user', JSON.stringify(freshUser));
            
            // Update UI
            loadUserData(freshUser);
        } else {
            console.warn('Failed to load fresh data, using cached data');
            const user = JSON.parse(localStorage.getItem('user'));
            loadUserData(user);
        }
    } catch (error) {
        console.error('Error loading fresh data:', error);
        const user = JSON.parse(localStorage.getItem('user'));
        loadUserData(user);
    }
}

function loadUserData(user) {
    console.log('Загрузка данных пользователя:', user);

    // Update header and profile info
    document.getElementById('userName').textContent = user.name || 'Пользователь';
    document.getElementById('profileName').textContent = user.name || 'Имя Фамилия';
    document.getElementById('profileEmail').textContent = user.email || 'email@example.com';
    document.getElementById('profileRole').textContent = user.role === 1 ? 'Администратор' : 'Пользователь';

    // Update info view
    const nameParts = (user.name || '').split(' ');
    document.getElementById('infoFirstName').textContent = nameParts[0] || 'Не указано';
    document.getElementById('infoLastName').textContent = nameParts[1] || 'Не указано';
    document.getElementById('infoEmail').textContent = user.email || 'Не указано';
    document.getElementById('infoCity').textContent = user.sity || 'Не указан';
    document.getElementById('infoGitHub').textContent = user.gitUrl || 'Не указан';
    document.getElementById('infoBio').textContent = user.bio || 'Информация о себе не указана. Расскажите о своем опыте, интересах и профессиональных целях.';

    // Update edit form
    document.getElementById('editFirstName').value = nameParts[0] || '';
    document.getElementById('editLastName').value = nameParts[1] || '';
    document.getElementById('editEmail').value = user.email || '';
    document.getElementById('editCity').value = user.sity || '';
    document.getElementById('editGitHub').value = user.gitUrl || '';
    document.getElementById('editBio').value = user.bio || '';

    // Update avatar
    if (user.imageUrl) {
        updateAvatarWithCheck(user.imageUrl);
    }

    // Update skills
    if (user.stacks) {
        loadSkills(user.stacks);
    }

    // Update stats (можно добавить реальные данные когда будет API)
    updateUserStats();
}

function updateUserStats() {
    // Временные данные для статистики
    // Позже можно заменить на реальные API вызовы
    document.getElementById('projectsCount').textContent = '0';
    document.getElementById('completedProjects').textContent = '0';
}

function setupTabNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();

            navItems.forEach(nav => nav.classList.remove('active'));
            tabContents.forEach(tab => tab.classList.remove('active'));

            this.classList.add('active');

            const tabId = this.getAttribute('data-tab') + '-tab';
            const tabElement = document.getElementById(tabId);
            if (tabElement) {
                tabElement.classList.add('active');
            }
        });
    });
}

function setupUserMenu() {
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');

    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });

        document.addEventListener('click', function () {
            userDropdown.classList.remove('show');
        });
    }
}

function setupProfileEditing() {
    const editInfoBtn = document.getElementById('editInfoBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const infoView = document.getElementById('infoView');
    const infoEditForm = document.getElementById('infoEditForm');

    if (editInfoBtn && cancelEditBtn && infoView && infoEditForm) {
        editInfoBtn.addEventListener('click', function () {
            infoView.style.display = 'none';
            infoEditForm.style.display = 'block';
        });

        cancelEditBtn.addEventListener('click', function () {
            infoView.style.display = 'block';
            infoEditForm.style.display = 'none';
        });

        infoEditForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const formData = {
                name: document.getElementById('editFirstName').value + (document.getElementById('editLastName').value ? ' ' + document.getElementById('editLastName').value : ''),
                email: document.getElementById('editEmail').value,
                sity: document.getElementById('editCity').value,
                gitUrl: document.getElementById('editGitHub').value,
                bio: document.getElementById('editBio').value
            };

            try {
                const response = await updateProfileInDB(formData);
                
                // Check if response is JSON
                const contentType = response.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    const text = await response.text();
                    console.error('Non-JSON response:', text);
                    throw new Error('Сервер вернул некорректный ответ');
                }

                if (response.ok) {
                    const result = await response.json();
                    
                    // Reload fresh user data
                    await loadFreshUserData(result.user.id || JSON.parse(localStorage.getItem('user')).id);
                    
                    showNotification('Данные профиля успешно обновлены!', 'success');
                    
                    infoView.style.display = 'block';
                    infoEditForm.style.display = 'none';
                } else {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Ошибка при обновлении профиля');
                }
            } catch (error) {
                console.error('Profile update error:', error);
                let errorMessage = error.message;
                if (error.name === 'SyntaxError') {
                    errorMessage = 'Ошибка связи с сервером. Проверьте подключение.';
                }
                showNotification('Ошибка при сохранении данных: ' + errorMessage, 'error');
            }
        });
    }
}

async function updateProfileInDB(data) {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    return await fetch(`${API_BASE}/user/${user.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
}

function setupSkillsManagement() {
    const addSkillBtn = document.getElementById('addSkillBtn');

    if (addSkillBtn) {
        addSkillBtn.addEventListener('click', function () {
            showNotification('Функция добавления навыков будет доступна в ближайшее время', 'info');
        });
    }

    document.addEventListener('click', function (e) {
        if (e.target.closest('.skill-remove')) {
            const skillTag = e.target.closest('.skill-tag');
            if (skillTag) {
                skillTag.remove();
                showNotification('Навык удален', 'info');
            }
        }
    });
}

function setupProjectsManagement() {
    const addProjectBtn = document.getElementById('addProjectBtn');

    if (addProjectBtn) {
        addProjectBtn.addEventListener('click', function () {
            showNotification('Функция создания проектов будет доступна в ближайшее время', 'info');
        });
    }
}

function setupAvatarUpload() {
    const avatarUploadBtn = document.getElementById('avatarUploadBtn');
    const avatarInput = document.getElementById('avatarInput');

    if (avatarUploadBtn && avatarInput) {
        avatarUploadBtn.addEventListener('click', function() {
            avatarInput.click();
        });

        avatarInput.addEventListener('change', async function(e) {
            const file = e.target.files[0];
            if (!file) return;

            let originalContent;
            try {
                // Save original content
                const profileAvatar = document.getElementById('profileAvatar');
                originalContent = profileAvatar.innerHTML;
                
                // Validate file
                validateImageFile(file);
                
                // Show loading state
                profileAvatar.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
                
                // Upload avatar
                const user = JSON.parse(localStorage.getItem('user'));
                const imageUrl = await uploadAvatar(file, user.id);
                
                // Update avatar in UI
                updateAvatarWithCheck(imageUrl);
                
                // Reset input
                avatarInput.value = '';
                
            } catch (error) {
                console.error('Avatar upload failed:', error);
                // Reset to original state on error
                const profileAvatar = document.getElementById('profileAvatar');
                if (originalContent) {
                    profileAvatar.innerHTML = originalContent;
                }
                showNotification('Ошибка при загрузке аватара: ' + error.message, 'error');
            }
        });
    }
}

async function uploadAvatar(file, userId) {
    try {
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('avatar', file);

        console.log('Uploading avatar for user:', userId);
        console.log('File details:', {
            name: file.name,
            type: file.type,
            size: file.size
        });
        
        const response = await fetch(`${API_BASE}/user/${userId}/avatar`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        console.log('Response status:', response.status);

        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response:', text);
            throw new Error('Сервер вернул некорректный ответ. Попробуйте еще раз.');
        }

        const result = await response.json();

        if (response.ok) {
            console.log('Avatar upload success:', result);
            
            // Update user data in localStorage
            const user = JSON.parse(localStorage.getItem('user'));
            user.imageUrl = result.imageUrl;
            localStorage.setItem('user', JSON.stringify(user));
            
            showNotification('Аватар успешно обновлен!', 'success');
            return result.imageUrl;
        } else {
            throw new Error(result.error || 'Ошибка загрузки аватара');
        }
    } catch (error) {
        console.error('Avatar upload error:', error);
        throw error;
    }
}

function validateImageFile(file) {
    const maxSize = file.type === 'image/gif' ? 15 * 1024 * 1024 : 4 * 1024 * 1024;
    
    if (file.size > maxSize) {
        const maxSizeMB = maxSize / (1024 * 1024);
        throw new Error(`Размер файла не должен превышать ${maxSizeMB}MB`);
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        throw new Error('Допустимые форматы: JPEG, PNG, GIF, WebP');
    }

    return true;
}

function updateAvatar(imageUrl) {
    const profileAvatar = document.getElementById('profileAvatar');
    const headerAvatar = document.getElementById('headerAvatar');
    
    if (profileAvatar) {
        if (imageUrl) {
            profileAvatar.innerHTML = '';
            profileAvatar.style.backgroundImage = `url('${getFullImageUrl(imageUrl)}')`;
            profileAvatar.style.backgroundSize = 'cover';
            profileAvatar.style.backgroundPosition = 'center';
            profileAvatar.style.backgroundRepeat = 'no-repeat';
        } else {
            profileAvatar.innerHTML = '<i class="fas fa-user"></i>';
            profileAvatar.style.backgroundImage = 'none';
            profileAvatar.style.backgroundColor = '#f8f9fa';
        }
    }
    
    if (headerAvatar) {
        if (imageUrl) {
            headerAvatar.innerHTML = '';
            headerAvatar.style.backgroundImage = `url('${getFullImageUrl(imageUrl)}')`;
            headerAvatar.style.backgroundSize = 'cover';
            headerAvatar.style.backgroundPosition = 'center';
            headerAvatar.style.backgroundRepeat = 'no-repeat';
        } else {
            const user = JSON.parse(localStorage.getItem('user'));
            const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
            headerAvatar.innerHTML = initial;
            headerAvatar.style.backgroundImage = 'none';
            headerAvatar.style.backgroundColor = '#3498db';
        }
    }
}

function getFullImageUrl(imageUrl) {
    if (!imageUrl) return '';
    
    // If it's already a full URL, return as is
    if (imageUrl.startsWith('http')) {
        return imageUrl;
    }
    
    // For production server - файлы теперь в папке фронтенда
    if (window.location.hostname === 'interactive-kuban.online') {
        // Если путь начинается с /uploads/, это наш новый путь
        if (imageUrl.startsWith('/uploads/')) {
            return `http://interactive-kuban.online${imageUrl}`;
        }
        // Старые пути тоже обрабатываем
        return `http://interactive-kuban.online${imageUrl}`;
    }
    
    // For local development
    // Для локальной разработки используем порт фронтенда 8083
    if (imageUrl.startsWith('/uploads/')) {
        return `http://localhost:8083${imageUrl}`;
    }
    return `http://localhost:8082${imageUrl}`;
}

function loadSkills(stacks) {
    const skillsList = document.getElementById('skillsList');
    if (!skillsList) return;
    
    if (typeof stacks === 'string') {
        try {
            stacks = JSON.parse(stacks);
        } catch (e) {
            console.error('Error parsing stacks:', e);
            stacks = [];
        }
    }
    
    if (Array.isArray(stacks)) {
        skillsList.innerHTML = stacks.map(skill => `
            <span class="skill-tag">
                ${skill}
                <button class="skill-remove"><i class="fas fa-times"></i></button>
            </span>
        `).join('');
    } else {
        skillsList.innerHTML = '<p class="no-skills">Навыки не указаны</p>';
    }
}

function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function (e) {
            e.preventDefault();

            if (confirm('Вы уверены, что хотите выйти?')) {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = 'login.html';
            }
        });
    }
}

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
    }, 4000);
}

// Добавляем обработку ошибок загрузки изображений
document.addEventListener('DOMContentLoaded', function() {
    // Обработка ошибок загрузки аватаров
    document.addEventListener('error', function(e) {
        if (e.target.tagName === 'DIV' && (e.target.id === 'profileAvatar' || e.target.id === 'headerAvatar')) {
            console.warn('Error loading avatar image, using fallback');
            const target = e.target;
            target.style.backgroundImage = 'none';
            target.innerHTML = '<i class="fas fa-user"></i>';
            target.style.backgroundColor = '#f8f9fa';
        }
    }, true);
});

// Добавляем функцию для проверки существования изображения
function checkImageExists(url, callback) {
    const img = new Image();
    img.onload = function() {
        callback(true);
    };
    img.onerror = function() {
        callback(false);
    };
    img.src = url;
}

// Улучшенная функция обновления аватара с проверкой существования
function updateAvatarWithCheck(imageUrl) {
    const fullUrl = getFullImageUrl(imageUrl);
    
    checkImageExists(fullUrl, function(exists) {
        if (exists) {
            updateAvatar(imageUrl);
        } else {
            console.warn('Avatar image not found:', fullUrl);
            // Используем fallback аватар
            const profileAvatar = document.getElementById('profileAvatar');
            const headerAvatar = document.getElementById('headerAvatar');
            
            if (profileAvatar) {
                profileAvatar.innerHTML = '<i class="fas fa-user"></i>';
                profileAvatar.style.backgroundImage = 'none';
                profileAvatar.style.backgroundColor = '#f8f9fa';
            }
            
            if (headerAvatar) {
                const user = JSON.parse(localStorage.getItem('user'));
                const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
                headerAvatar.innerHTML = initial;
                headerAvatar.style.backgroundImage = 'none';
                headerAvatar.style.backgroundColor = '#3498db';
            }
        }
    });
}
