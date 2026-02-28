// ==================== APP INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initializePage();
    setupEventListeners();
    loadDashboardData();
});

// ==================== PAGE INITIALIZATION ====================
function initializePage() {
    console.log('Smart Energy App инициализирован');
    showSection('dashboard');
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            showSection(section);
            
            // Update active state
            document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Chart period controls
    document.querySelectorAll('.btn-small').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-small').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateConsumptionChart(btn.dataset.period);
        });
    });

    // Eco Mode Button
    document.getElementById('ecoModeBtn')?.addEventListener('click', activateEcoMode);
}

// ==================== SECTION NAVIGATION ====================
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        
        // Initialize charts for specific sections
        if (sectionId === 'forecast') {
            setTimeout(() => initForecastChart(), 100);
        } else if (sectionId === 'analytics') {
            setTimeout(() => {
                initMonthlyChart();
                initWeeklyDistributionChart();
            }, 100);
        }
    }
}

// ==================== CONSUMPTION CHART ====================
let consumptionChart = null;

function initConsumptionChart() {
    const ctx = document.getElementById('consumptionChart');
    if (!ctx) return;

    const data = generateHourlyConsumption();

    consumptionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Потребление (кВт·ч)',
                data: data.values,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#10B981',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 12, weight: 600 },
                        color: '#6B7280',
                        padding: 20
                    }
                },
                filler: {
                    propagate: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' кВт·ч';
                        },
                        font: { size: 11 },
                        color: '#6B7280'
                    },
                    grid: {
                        color: 'rgba(107, 114, 128, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        font: { size: 11 },
                        color: '#6B7280'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function updateConsumptionChart(period) {
    if (!consumptionChart) {
        initConsumptionChart();
        return;
    }

    const data = generateConsumptionByPeriod(period);
    consumptionChart.data.labels = data.labels;
    consumptionChart.data.datasets[0].data = data.values;
    consumptionChart.update();
}

// ==================== FORECAST CHART ====================
function initForecastChart() {
    const ctx = document.getElementById('forecastChart');
    if (!ctx) return;

    const data = generateForecastData();

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [
                {
                    label: 'Прогноз (кВт·ч)',
                    data: data.forecast,
                    backgroundColor: 'rgba(59, 130, 246, 0.7)',
                    borderColor: '#3B82F6',
                    borderWidth: 2,
                    borderRadius: 6
                },
                {
                    label: 'Нормальный расход',
                    data: data.normal,
                    backgroundColor: 'rgba(16, 185, 129, 0.3)',
                    borderColor: '#10B981',
                    borderWidth: 2,
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 12, weight: 600 },
                        color: '#6B7280',
                        padding: 20
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' кВт·ч';
                        },
                        font: { size: 11 },
                        color: '#6B7280'
                    },
                    grid: {
                        color: 'rgba(107, 114, 128, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        font: { size: 11 },
                        color: '#6B7280'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ==================== MONTHLY CHART ====================
function initMonthlyChart() {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;

    const data = generateMonthlyData();

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Дневное потребление (кВт·ч)',
                data: data.values,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointBackgroundColor: '#10B981'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 11, weight: 600 },
                        color: '#6B7280'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' кВт·ч';
                        },
                        font: { size: 10 },
                        color: '#6B7280'
                    },
                    grid: {
                        color: 'rgba(107, 114, 128, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        font: { size: 10 },
                        color: '#6B7280'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ==================== WEEKLY DISTRIBUTION CHART ====================
function initWeeklyDistributionChart() {
    const ctx = document.getElementById('weeklyDistributionChart');
    if (!ctx) return;

    const data = generateWeeklyDistribution();

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.labels,
            datasets: [{
                data: data.values,
                backgroundColor: [
                    '#10B981',
                    '#3B82F6',
                    '#F59E0B',
                    '#EF4444',
                    '#8B5CF6',
                    '#EC4899',
                    '#06B6D4'
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { size: 11, weight: 600 },
                        color: '#6B7280',
                        padding: 15
                    }
                }
            }
        }
    });
}

// ==================== DATA GENERATION ====================

function generateHourlyConsumption() {
    const hours = Array.from({length: 24}, (_, i) => {
        const hour = i.toString().padStart(2, '0');
        return `${hour}:00`;
    });

    // Симулируем потребление с пиками в учебное время
    const baseLoad = 3;
    const values = hours.map((_, i) => {
        if (i < 6) return baseLoad + Math.random() * 1; // Ночь
        if (i >= 6 && i < 8) return 4 + Math.random() * 2; // Утро
        if (i >= 8 && i < 16) return 6 + Math.random() * 3; // День (учёба)
        if (i >= 16 && i < 18) return 5 + Math.random() * 2; // Вечер
        return baseLoad + Math.random() * 1; // Ночь
    });

    return { labels: hours, values };
}

function generateConsumptionByPeriod(period) {
    if (period === 'day') {
        return generateHourlyConsumption();
    } else if (period === 'week') {
        const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        const values = [115, 120, 118, 122, 125, 85, 82];
        return { labels: days, values };
    } else if (period === 'month') {
        const dates = Array.from({length: 28}, (_, i) => `${i + 1} февр`);
        const values = dates.map(() => 100 + Math.random() * 40);
        return { labels: dates, values };
    }
}

function generateForecastData() {
    const labels = ['Завтра', '02 мар', '03 мар', '04 мар', '05 мар', '06 мар', '07 мар', '08 мар'];
    const forecast = [128, 85, 82, 125, 120, 118, 122, 125];
    const normal = [120, 90, 85, 120, 120, 120, 120, 120];
    
    return { labels, forecast, normal };
}

function generateMonthlyData() {
    const labels = Array.from({length: 28}, (_, i) => `${i + 1}`);
    const values = labels.map((_, i) => {
        const baseValue = 110;
        const variance = Math.sin(i / 5) * 15;
        const noise = Math.random() * 20 - 10;
        return Math.max(70, baseValue + variance + noise);
    });
    
    return { labels, values };
}

function generateWeeklyDistribution() {
    return {
        labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
        values: [115, 120, 118, 122, 125, 85, 82]
    };
}

// ==================== DATA LOADING ====================

function loadDashboardData() {
    // Инициализируем основной график
    setTimeout(() => {
        initConsumptionChart();
    }, 100);
}

// ==================== ECO MODE ====================

function activateEcoMode() {
    const btn = document.getElementById('ecoModeBtn');
    btn.style.animation = 'pulse 0.6s ease-in-out';
    
    // Показываем уведомление
    showNotification('🌍 Режим Эко-дня активирован!', 'success');
    
    // Отправляем сигнал на все устройства
    console.log('Режим Эко-дня активирован. Сигнал отправлен на все зоны.');
    
    setTimeout(() => {
        btn.style.animation = '';
    }, 600);
}

// ==================== NOTIFICATIONS ====================

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? '#10B981' : '#3B82F6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        font-weight: 600;
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ==================== ANIMATIONS ====================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ==================== RESPONSIVE ====================

window.addEventListener('resize', () => {
    if (consumptionChart) {
        consumptionChart.resize();
    }
});
// ==================== PROFILE MANAGEMENT ====================

function loadProfileData() {
    const profileData = {
        name: 'Администратор',
        lastname: 'Школы',
        email: 'admin@school.ru',
        phone: '+7 (999) 123-45-67',
        position: 'Директор школы',
        avatar: 'https://via.placeholder.com/150',
        stats: {
            totalSavings: '2,450 кВт·ч',
            moneySaved: '7,840₸',
            currentRank: '#1 из 15',
            achievements: 8
        },
        achievements: [
            { id: 1, emoji: '⭐', title: 'Звезда Энергии', date: '15 февраля' },
            { id: 2, emoji: '💡', title: 'LED-Чемпион', date: '10 февраля' },
            { id: 3, emoji: '🌱', title: 'Эко-Герой', date: '5 февраля' },
            { id: 4, emoji: '🚀', title: 'Восходящий Тренд', date: '28 января' },
            { id: 5, emoji: '💻', title: 'Сберегатель', date: '20 января' },
            { id: 6, emoji: '🏅', title: 'Проверенный Эксперт', date: '15 января' },
            { id: 7, emoji: '📚', title: 'Активист', date: '10 января' },
            { id: 8, emoji: '🎯', title: 'Точность', date: '5 января' }
        ],
        activity: [
            { icon: '✅', text: 'Принял рекомендацию "Выключайте проекторы"', time: '2 часа назад' },
            { icon: '🎖️', text: 'Получено достижение "LED-Чемпион"', time: 'Вчера в 14:30' },
            { icon: '🏆', text: 'Занял 1-е место в рейтинге', time: '3 дня назад' },
            { icon: '⚡', text: 'Активирован режим Эко-дня', time: '5 дней назад' },
            { icon: '📊', text: 'Просмотрен отчёт по аналитике', time: '1 неделю назад' }
        ]
    };

    // Обновляем профиль
    document.getElementById('profileName').textContent = profileData.name + ' ' + profileData.lastname;
    document.getElementById('nameInput').value = profileData.name;
    document.getElementById('lastnameInput').value = profileData.lastname;
    document.getElementById('emailInput').value = profileData.email;
    document.getElementById('phoneInput').value = profileData.phone;
    document.getElementById('positionInput').value = profileData.position;

    // Обновляем аватар
    document.querySelectorAll('.profile-avatar img, .user-profile img, #headerUserProfile img').forEach(img => {
        img.src = profileData.avatar;
    });

    return profileData;
}

// Edit Profile Modal
function setupProfileModal() {
    const editBtn = document.getElementById('editProfileBtn');
    const modal = document.getElementById('profileModal');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.getElementById('modalCancel');
    const saveBtn = document.querySelector('.modal-footer .btn-primary');

    if (editBtn) {
        editBtn.addEventListener('click', () => {
            document.getElementById('editName').value = document.getElementById('nameInput').value;
            document.getElementById('editLastname').value = document.getElementById('lastnameInput').value;
            document.getElementById('editEmail').value = document.getElementById('emailInput').value;
            document.getElementById('editPhone').value = document.getElementById('phoneInput').value;
            modal.classList.add('active');
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            document.getElementById('nameInput').value = document.getElementById('editName').value;
            document.getElementById('lastnameInput').value = document.getElementById('editLastname').value;
            document.getElementById('emailInput').value = document.getElementById('editEmail').value;
            document.getElementById('phoneInput').value = document.getElementById('editPhone').value;
            
            const fullName = document.getElementById('editName').value + ' ' + document.getElementById('editLastname').value;
            document.getElementById('profileName').textContent = fullName;
            
            modal.classList.remove('active');
            showNotification('✅ Профиль успешно обновлён!', 'success');
        });
    }

    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
}

// Initialize profile on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProfileData();
    setupProfileModal();
});