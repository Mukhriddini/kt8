// Основные элементы DOM
const ipAddressElement = document.getElementById('ip-address');
const countryElement = document.getElementById('country');
const cityElement = document.getElementById('city');
const regionElement = document.getElementById('region');
const orgElement = document.getElementById('org');
const postalElement = document.getElementById('postal');
const timezoneElement = document.getElementById('timezone');
const localTimeElement = document.getElementById('local-time');
const statusElement = document.getElementById('status');
const refreshBtn = document.getElementById('refresh-btn');
const manualRefreshBtn = document.getElementById('manual-refresh');
const copyIpBtn = document.getElementById('copy-ip');
const toggleDetailsBtn = document.getElementById('toggle-details');
const additionalInfoElement = document.getElementById('additional-info');

// API endpoints
const IP_API_URL = 'https://api.ipify.org/?format=json';
const GEO_API_BASE = 'https://ipinfo.io/';

// Основные переменные
let currentIp = '';
let isInitialized = false;

/**
 * Инициализация приложения
 */
function init() {
    updateStatus('Загрузка данных...', 'loading');
    getIpAddress();
    
    // Назначение обработчиков событий
    refreshBtn.addEventListener('click', refreshData);
    manualRefreshBtn.addEventListener('click', refreshData);
    copyIpBtn.addEventListener('click', copyIpToClipboard);
    toggleDetailsBtn.addEventListener('click', toggleAdditionalInfo);
    
    // Отображение текущего времени в часовом поясе пользователя
    updateLocalTime();
    setInterval(updateLocalTime, 1000);
}

/**
 * Обновление статуса выполнения
 * @param {string} message - Сообщение статуса
 * @param {string} type - Тип статуса: loading, success, error
 */
function updateStatus(message, type = 'loading') {
    statusElement.innerHTML = '';
    
    if (type === 'loading') {
        statusElement.innerHTML = '<div class="spinner"></div><span>' + message + '</span>';
        statusElement.className = 'status-message';
    } else if (type === 'success') {
        statusElement.innerHTML = '<i class="fas fa-check-circle" style="color:#2ecc71; font-size:1.2rem;"></i><span>' + message + '</span>';
        statusElement.className = 'status-message success';
    } else if (type === 'error') {
        statusElement.innerHTML = '<i class="fas fa-exclamation-circle" style="color:#e74c3c; font-size:1.2rem;"></i><span>' + message + '</span>';
        statusElement.className = 'status-message error';
    }
}

/**
 * Получение IP-адреса пользователя
 */
async function getIpAddress() {
    try {
        const response = await fetch(IP_API_URL);
        
        if (!response.ok) {
            throw new Error(`Ошибка API: ${response.status}`);
        }
        
        const data = await response.json();
        currentIp = data.ip;
        
        // Обновляем отображение IP-адреса
        ipAddressElement.textContent = currentIp;
        ipAddressElement.classList.remove('loading');
        
        // Получаем геолокацию по IP
        getGeoLocation(currentIp);
        
    } catch (error) {
        console.error('Ошибка при получении IP:', error);
        ipAddressElement.textContent = 'Не удалось получить IP';
        ipAddressElement.classList.add('loading');
        updateStatus('Ошибка при получении IP-адреса', 'error');
    }
}

/**
 * Получение геолокации по IP-адресу
 * @param {string} ip - IP-адрес для поиска геолокации
 */
async function getGeoLocation(ip) {
    try {
        updateStatus('Получение данных геолокации...', 'loading');
        
        const response = await fetch(`${GEO_API_BASE}${ip}/geo`);
        
        if (!response.ok) {
            throw new Error(`Ошибка API: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Обновляем отображение данных геолокации
        updateGeoData(data);
        updateStatus('Данные успешно получены', 'success');
        
        // Если это первый запуск, отмечаем инициализацию
        if (!isInitialized) {
            isInitialized = true;
        }
        
    } catch (error) {
        console.error('Ошибка при получении геолокации:', error);
        updateStatus('Ошибка при получении данных геолокации', 'error');
        
        // Показываем сообщения об ошибке в полях
        countryElement.textContent = 'Ошибка загрузки';
        cityElement.textContent = 'Ошибка загрузки';
        regionElement.textContent = 'Ошибка загрузки';
        orgElement.textContent = 'Ошибка загрузки';
        postalElement.textContent = 'Ошибка загрузки';
        timezoneElement.textContent = 'Ошибка загрузки';
    }
}

/**
 * Обновление данных геолокации на странице
 * @param {Object} data - Данные геолокации
 */
function updateGeoData(data) {
    // Обновляем основные поля
    countryElement.textContent = data.country || 'Неизвестно';
    cityElement.textContent = data.city || 'Неизвестно';
    regionElement.textContent = data.region || 'Неизвестно';
    orgElement.textContent = data.org || 'Неизвестно';
    postalElement.textContent = data.postal || 'Неизвестно';
    
    // Обрабатываем часовой пояс
    const timezone = data.timezone || '';
    timezoneElement.textContent = timezone || 'Неизвестно';
    
    // Если есть часовой пояс, обновляем местное время
    if (timezone) {
        updateLocalTime();
    }
}

/**
 * Обновление отображения местного времени
 */
function updateLocalTime() {
    try {
        const timezone = timezoneElement.textContent;
        
        // Если часовой пояс известен, отображаем время с учетом часового пояса
        if (timezone && timezone !== '—' && timezone !== 'Неизвестно' && timezone !== 'Ошибка загрузки') {
            const now = new Date();
            const formatter = new Intl.DateTimeFormat('ru-RU', {
                timeZone: timezone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            
            const formattedDate = formatter.format(now);
            localTimeElement.textContent = formattedDate;
        } else {
            // Иначе показываем локальное время браузера
            const now = new Date();
            const options = {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            };
            
            localTimeElement.textContent = now.toLocaleDateString('ru-RU', options);
        }
    } catch (error) {
        console.error('Ошибка при обновлении времени:', error);
        localTimeElement.textContent = 'Ошибка определения времени';
    }
}

/**
 * Обновление всех данных
 */
function refreshData() {
    // Сбрасываем отображение
    ipAddressElement.textContent = 'Загрузка...';
    ipAddressElement.classList.add('loading');
    
    countryElement.textContent = '—';
    cityElement.textContent = '—';
    regionElement.textContent = '—';
    orgElement.textContent = '—';
    postalElement.textContent = '—';
    timezoneElement.textContent = '—';
    localTimeElement.textContent = '—';
    
    // Запрашиваем данные заново
    getIpAddress();
}

/**
 * Копирование IP-адреса в буфер обмена
 */
function copyIpToClipboard() {
    if (!currentIp) {
        alert('IP-адрес еще не загружен');
        return;
    }
    
    navigator.clipboard.writeText(currentIp)
        .then(() => {
            // Временно меняем текст кнопки
            const originalText = copyIpBtn.innerHTML;
            copyIpBtn.innerHTML = '<i class="fas fa-check"></i> Скопировано!';
            
            setTimeout(() => {
                copyIpBtn.innerHTML = originalText;
            }, 2000);
        })
        .catch(err => {
            console.error('Ошибка при копировании:', err);
            alert('Не удалось скопировать IP-адрес');
        });
}

/**
 * Переключение отображения дополнительной информации
 */
function toggleAdditionalInfo() {
    additionalInfoElement.classList.toggle('hidden');
    
    // Меняем иконку и текст кнопки
    const icon = toggleDetailsBtn.querySelector('i');
    if (additionalInfoElement.classList.contains('hidden')) {
        icon.className = 'fas fa-chevron-down';
        toggleDetailsBtn.innerHTML = '<i class="fas fa-chevron-down"></i> Подробности';
    } else {
        icon.className = 'fas fa-chevron-up';
        toggleDetailsBtn.innerHTML = '<i class="fas fa-chevron-up"></i> Скрыть подробности';
    }
}

// Инициализация приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', init);