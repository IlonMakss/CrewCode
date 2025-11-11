
document.addEventListener('DOMContentLoaded', function() {
    const user = JSON.parse(localStorage.getItem('user'));
    const authButtons = document.getElementById('authButtons');
    
    if (user) {

        authButtons.innerHTML = `
            <div class="user-menu">
                <button class="user-btn" id="userMenuBtn">
                    <div class="user-avatar" id="headerAvatar">
                        ${user.imageUrl ? 
                            `<img src="${user.imageUrl}" alt="${user.name}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;">` : 
                            `<div style="width: 32px; height: 32px; border-radius: 50%; background: #3498db; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                                ${user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            </div>`
                        }
                    </div>
                    <span class="user-name">${user.name || 'Пользователь'}</span>
                    <i class="fas fa-chevron-down"></i>
                </button>
                <div class="user-dropdown" id="userDropdown">
                    <a href="profile.html" class="dropdown-item">
                        <i class="fas fa-user"></i> Мой профиль
                    </a>
                    ${user.role === 1 ? `
                        <a href="admin.html" class="dropdown-item">
                            <i class="fas fa-crown"></i> Админ панель
                        </a>
                    ` : ''}
                    <a href="settings.html" class="dropdown-item">
                        <i class="fas fa-cog"></i> Настройки
                    </a>
                    <div class="dropdown-divider"></div>
                    <a href="#" class="dropdown-item logout-btn" id="logoutBtn">
                        <i class="fas fa-sign-out-alt"></i> Выйти
                    </a>
                </div>
            </div>
        `;
        

        setupUserMenu();
        setupLogout();
    }
});

function setupUserMenu() {
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });
        
        document.addEventListener('click', function() {
            userDropdown.classList.remove('show');
        });
    }
}

function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (confirm('Вы уверены, что хотите выйти?')) {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.reload();
            }
        });
    }
}
