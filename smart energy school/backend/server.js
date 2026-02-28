// ==================== BACKEND SERVER ====================
// Node.js + Express сервер для Smart Energy

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// ==================== DATA STORAGE ====================

let energyData = {
    dailyConsumption: [],
    hourlyConsumption: [],
    zones: {
        classrooms: { consumption: 54, percentage: 45 },
        gymnasium: { consumption: 24, percentage: 20 },
        cafeteria: { consumption: 21.6, percentage: 18 },
        library: { consumption: 20.4, percentage: 17 }
    },
    classes: [
        { id: 1, name: '11А', teacher: 'Учитель физики', points: 2450, badges: ['⭐', '💡', '🌱'], level: 5 },
        { id: 2, name: '10Б', teacher: 'Учитель истории', points: 2180, badges: ['💻', '🎯'], level: 4 },
        { id: 3, name: '9В', teacher: 'Учитель математики', points: 1950, badges: ['🚀'], level: 4 },
        { id: 4, name: '11Б', teacher: 'Учитель химии', points: 1820, badges: ['💪'], level: 3 },
        { id: 5, name: '10А', teacher: 'Учитель русского', points: 1650, badges: ['📚'], level: 3 },
        { id: 6, name: '9А', teacher: 'Учитель английского', points: 1480, badges: ['🎖️'], level: 3 },
        { id: 7, name: '9Б', teacher: 'Учитель биологии', points: 1200, badges: ['🆕'], level: 2 }
    ],
    recommendations: [
        {
            id: 1,
            title: 'Выключайте проекторы после уроков',
            priority: 'high',
            savings: 15,
            currentUsage: 18,
            potentialUsage: 3,
            yearlyString: '5,475 кВт·ч'
        },
        {
            id: 2,
            title: 'Замените обычные лампы на LED',
            priority: 'high',
            savings: 12,
            currentUsage: 14.4,
            potentialUsage: 3.6,
            yearlyString: '3,942 кВт·ч'
        },
        {
            id: 3,
            title: 'Установите датчики движения в коридорах',
            priority: 'medium',
            savings: 8,
            currentUsage: 9.6,
            potentialUsage: null,
            yearlyString: '3,504 кВт·ч'
        },
        {
            id: 4,
            title: 'Не оставляйте компьютеры включёнными',
            priority: 'medium',
            savings: 6,
            currentUsage: 7.2,
            potentialUsage: 1.8,
            yearlyString: '1,971 кВт·ч'
        },
        {
            id: 5,
            title: 'Сократите отопление в пустых кабинетах',
            priority: 'low',
            savings: 4,
            currentUsage: 4.8,
            potentialUsage: null,
            yearlyString: '1,752 кВт·ч'
        }
    ]
};

// ==================== ROUTES ====================

// Get current energy consumption
app.get('/api/consumption/current', (req, res) => {
    res.json({
        today: 120,
        yesterday: 108,
        trend: '+10%',
        monthlyBudget: 2450
    });
});

// Get hourly consumption
app.get('/api/consumption/hourly', (req, res) => {
    const hours = Array.from({length: 24}, (_, i) => {
        const hour = i.toString().padStart(2, '0');
        return `${hour}:00`;
    });

    const baseLoad = 3;
    const values = hours.map((_, i) => {
        if (i < 6) return baseLoad + Math.random() * 1;
        if (i >= 6 && i < 8) return 4 + Math.random() * 2;
        if (i >= 8 && i < 16) return 6 + Math.random() * 3;
        if (i >= 16 && i < 18) return 5 + Math.random() * 2;
        return baseLoad + Math.random() * 1;
    });

    res.json({ labels: hours, values });
});

// Get zones consumption
app.get('/api/zones', (req, res) => {
    res.json(energyData.zones);
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
    const sorted = [...energyData.classes].sort((a, b) => b.points - a.points);
    res.json(sorted);
});

// Get recommendations
app.get('/api/recommendations', (req, res) => {
    res.json(energyData.recommendations);
});

// Get forecast
app.get('/api/forecast', (req, res) => {
    res.json({
        days: [
            { date: '01 марта', weather: '🌤️', prediction: 128, reason: 'Высокий расход' },
            { date: '02 марта (Сб)', weather: '🌧️', prediction: 85, reason: 'Школа закрыта' },
            { date: '03 марта (Вс)', weather: '☀️', prediction: 82, reason: 'Но��мальный расход' },
            { date: 'Неделя 04-08', weather: '📊', prediction: 765, reason: 'На 8% выше нормы' }
        ]
    });
});

// Get analytics
app.get('/api/analytics', (req, res) => {
    res.json({
        monthlyMax: 145,
        monthlyMin: 65,
        monthlyAverage: 108,
        yearlyComparison: { current: 3150, previous: 3315, change: -5 },
        goalProgress: 78
    });
});

// Accept recommendation
app.post('/api/recommendations/:id/accept', (req, res) => {
    const { id } = req.params;
    const rec = energyData.recommendations.find(r => r.id === parseInt(id));
    
    if (rec) {
        rec.accepted = true;
        res.json({ success: true, message: 'Рекомендация принята!' });
    } else {
        res.status(404).json({ error: 'Рекомендация не найдена' });
    }
});

// Activate eco mode
app.post('/api/eco-mode/activate', (req, res) => {
    res.json({
        success: true,
        message: 'Режим Эко-дня активирован',
        affectedZones: ['classrooms', 'gymnasium', 'cafeteria', 'library'],
        estimatedSavings: '18 кВт·ч'
    });
});

// Get challenges
app.get('/api/challenges', (req, res) => {
    res.json({
        active: [
            {
                id: 1,
                title: 'Проектор-вызов',
                description: 'Класс, который выключит проектор сразу после урока, получит 50 баллов.',
                daysLeft: 7,
                participants: 8,
                progress: 65
            },
            {
                id: 2,
                title: 'Эко-Дневной Марафон',
                description: 'Сегодняшний класс с наименьшим расходом энергии получит +100 баллов!',
                daysLeft: null,
                participants: null,
                progress: 40
            },
            {
                id: 3,
                title: 'Режим Сна ПК',
                description: 'Настройте режим сна на всех компьютерах класса - получите бейдж!',
                daysLeft: 14,
                participants: 5,
                progress: 20
            }
        ]
    });
});

// ==================== ERROR HANDLING ====================

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error' });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`Smart Energy Server запущен на http://localhost:${PORT}`);
    console.log('API endpoints доступны для фронтенда');
});

module.exports = app;