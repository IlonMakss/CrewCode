const API_BASE = "/api/v1";

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Admin panel loaded');
    console.log('📊 Stats container:', document.getElementById('statsContainer'));
    
    // Check if user is admin
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 1) {
        showNotification('Доступ запрещен. Требуются права администратора.', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return;
    }
    
    initializeDashboard();
});

async function initializeDashboard() {
    console.log('📊 Initializing dashboard...');
    await loadStatsData();
    await loadUsersData();
}

async function loadStatsData() {
    try {
        console.log('📊 Loading dashboard stats from:', `${API_BASE}/admin/stats`);
        
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/admin/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        console.log('📊 Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const stats = await response.json();
        console.log('✅ Stats loaded:', stats);
        
        const onlineUsers = Math.floor(Math.random() * (stats.total_users || 2)) + 1;
        
        const statsHTML = `
            <div class="stat-card fade-in">
                <div class="stat-icon"><i class="fas fa-users"></i></div>
                <div class="stat-number">${stats.total_users || 0}</div>
                <div class="stat-label">Всего пользователей</div>
                <div class="online-status status-online" style="margin-top: 10px;">
                    <span class="status-dot"></span>
                    ${onlineUsers} онлайн
                </div>
            </div>
            <div class="stat-card fade-in">
                <div class="stat-icon"><i class="fas fa-crown"></i></div>
                <div class="stat-number">${stats.total_admins || 0}</div>
                <div class="stat-label">Администраторов</div>
                <div style="margin-top: 10px; font-size: 0.8rem; color: #6c757d;">
                    <i class="fas fa-shield-alt"></i> Управление системой
                </div>
            </div>
            <div class="stat-card fade-in">
                <div class="stat-icon"><i class="fas fa-user"></i></div>
                <div class="stat-number">${stats.total_regular_users || 0}</div>
                <div class="stat-label">Обычных пользователей</div>
                <div style="margin-top: 10px; font-size: 0.8rem; color: #6c757d;">
                    <i class="fas fa-code"></i> Разработчики
                </div>
            </div>
            <div class="stat-card fade-in">
                <div class="stat-icon"><i class="fas fa-chart-pie"></i></div>
                <div class="stat-number">${stats.total_users ? Math.round((stats.total_admins / stats.total_users) * 100) : 0}%</div>
                <div class="stat-label">Админов в системе</div>
                <div style="margin-top: 10px; font-size: 0.8rem; color: #6c757d;">
                    <i class="fas fa-percentage"></i> От общего числа
                </div>
            </div>
        `;
        
        console.log('Stats HTML:', statsHTML);
        document.getElementById('statsContainer').innerHTML = statsHTML;
        console.log('Stats rendered to DOM');
        
    } catch (error) {
        console.error('Error loading stats:', error);
        document.getElementById('statsContainer').innerHTML = `
            <div class="error">
                <strong>Ошибка загрузки статистики:</strong><br>
                ${error.message}<br>
                <button class="retry-button" onclick="loadStatsData()">
                    <i class="fas fa-redo"></i> Попробовать снова
                </button>
            </div>
        `;
    }
}

async function loadUsersData() {
    try {
        console.log('Loading users data...');
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/admin/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const users = await response.json();
        console.log('Users loaded:', users);
        displayUsers(users);
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersContainer').innerHTML = `
            <div class="error">
                <strong>Ошибка загрузки пользователей:</strong><br>
                ${error.message}<br>
                <button class="retry-button" onclick="loadUsersData()">
                    <i class="fas fa-redo"></i> Попробовать снова
                </button>
            </div>
        `;
    }
}

// Display users in table
function displayUsers(users) {
    if (!users || users.length === 0) {
        document.getElementById('usersContainer').innerHTML = `
            <div class="loading">
                <i class="fas fa-users"></i><br>
                Нет пользователей для отображения
            </div>
        `;
        return;
    }

    const usersHTML = `
        <div class="table-container">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Пользователь</th>
                        <th>Email</th>
                        <th>Город</th>
                        <th>Уровень</th>
                        <th>Статус</th>
                        <th>Роль</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(user => {
                        const isOnline = Math.random() > 0.3;
                        const level = user.Level || 1;
                        const avatarHtml = user.imageUrl ? 
                            `<div class="user-avatar" style="background-image: url('${user.imageUrl}'); background-size: cover; background-position: center;"></div>` :
                            `<div class="user-avatar" style="background: ${getRandomColor()};">${user.name ? user.name.charAt(0) : 'U'}${user.lastName ? user.lastName.charAt(0) : ''}</div>`;
                        
                        return `
                        <tr class="fade-in">
                            <td>
                                <div class="user-info">
                                    ${avatarHtml}
                                    <div class="user-details">
                                        <div class="user-name">${user.name || 'Не указано'} ${user.lastName || ''}</div>
                                        <div class="user-id">ID: ${user.id}</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <i class="fas fa-envelope" style="color: #6c757d;"></i>
                                    ${user.email || 'Не указан'}
                                </div>
                            </td>
                            <td>
                                ${user.sity ? `
                                    <div style="display: flex; align-items: center; gap: 8px;">
                                        <i class="fas fa-map-marker-alt" style="color: #e74c3c;"></i>
                                        ${user.sity}
                                    </div>
                                ` : '<span style="color: #6c757d;">Не указан</span>'}
                            </td>
                            <td>
                                <span class="level-badge level-${level}">
                                    <i class="fas fa-star" style="margin-right: 4px;"></i>
                                    Уровень ${level}
                                </span>
                            </td>
                            <td>
                                <div class="online-status ${isOnline ? 'status-online' : 'status-offline'}">
                                    <span class="status-dot"></span>
                                    ${isOnline ? 'В сети' : 'Не в сети'}
                                </div>
                            </td>
                            <td>
                                <span class="${user.role === 1 ? 'role-admin' : 'role-user'}">
                                    <i class="fas ${user.role === 1 ? 'fa-crown' : 'fa-user'}" style="margin-right: 4px;"></i>
                                    ${user.role === 1 ? 'Админ' : 'Пользователь'}
                                </span>
                            </td>
                            <td>
                                <div class="action-buttons">
                                    ${user.role === 1 ? 
                                        `<button class="btn btn-sm btn-warning" onclick="changeRole(${user.id}, 0)" title="Сделать пользователем">
                                            <i class="fas fa-user"></i>
                                        </button>` :
                                        `<button class="btn btn-sm btn-warning" onclick="changeRole(${user.id}, 1)" title="Сделать администратором">
                                            <i class="fas fa-crown"></i>
                                        </button>`
                                    }
                                    <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})" title="Удалить пользователя">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `}).join('')}
                </tbody>
            </table>
        </div>
    `;

    document.getElementById('usersContainer').innerHTML = usersHTML;
}

async function changeRole(userId, newRole) {
    if (!confirm(`Вы уверены, что хотите ${newRole === 1 ? 'сделать пользователя администратором' : 'забрать права администратора'}?`)) {
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ role: newRole })
        });

        if (response.ok) {
            showNotification('Роль пользователя успешно изменена!', 'success');
            loadUsersData();
            loadStatsData();
        } else {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        showNotification('Ошибка при изменении роли пользователя: ' + error.message, 'error');
    }
}

async function deleteUser(userId) {
    if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) {
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/admin/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            showNotification('Пользователь успешно удален!', 'success');
            loadUsersData();
            loadStatsData();
        } else {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        showNotification('Ошибка при удалении пользователя: ' + error.message, 'error');
    }
}

function searchUsers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const table = document.querySelector('.admin-table');
    
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    let hasResults = false;
    
    rows.forEach(row => {
        const name = row.cells[0].textContent.toLowerCase();
        const email = row.cells[1].textContent.toLowerCase();
        const city = row.cells[2].textContent.toLowerCase();
        
        if (name.includes(searchTerm) || email.includes(searchTerm) || city.includes(searchTerm)) {
            row.style.display = '';
            hasResults = true;
        } else {
            row.style.display = 'none';
        }
    });
}

function getRandomColor() {
    const colors = [
        'linear-gradient(135deg, #3498db, #2980b9)',
        'linear-gradient(135deg, #e74c3c, #c0392b)',
        'linear-gradient(135deg, #2ecc71, #27ae60)',
        'linear-gradient(135deg, #f39c12, #e67e22)',
        'linear-gradient(135deg, #9b59b6, #8e44ad)',
        'linear-gradient(135deg, #1abc9c, #16a085)',
        'linear-gradient(135deg, #34495e, #2c3e50)',
        'linear-gradient(135deg, #d35400, #c0392b)'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type} fade-in`;
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 1000;
            max-width: 300px;
        ">
            <i class="fas ${type === 'success' ? 'fa-check' : type === 'error' ? 'fa-exclamation' : 'fa-info'}"></i>
            ${message}
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showDashboard() {
    console.log('📊 Dashboard navigation clicked');
    const navLinks = document.querySelectorAll('.admin-nav a');
    if (navLinks.length > 0) {
        navLinks.forEach(link => {
            link.classList.remove('active');
        });
        if (navLinks[0]) {
            navLinks[0].classList.add('active');
        }
    }
    
    initializeDashboard();
}

function showUsers() {
    console.log('Users navigation clicked');
    const navLinks = document.querySelectorAll('.admin-nav a');
    if (navLinks.length > 1) {
        navLinks.forEach(link => {
            link.classList.remove('active');
        });
        if (navLinks[1]) {
            navLinks[1].classList.add('active');
        }
    }
    
    loadUsersData();
}

document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keyup', function(event) {
            if (event.key === 'Enter') {
                searchUsers();
            }
        });
    }
});

window.showDashboard = showDashboard;
window.showUsers = showUsers;
window.searchUsers = searchUsers;
window.changeRole = changeRole;
window.deleteUser = deleteUser;
window.loadStatsData = loadStatsData;
window.loadUsersData = loadUsersData;
window.initializeDashboard = initializeDashboard;
