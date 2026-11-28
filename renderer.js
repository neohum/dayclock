const axios = require('axios');
const { remote } = require('electron');

// 시계와 날짜 업데이트 함수
function updateClock() {
    const now = new Date();
    
    // 시간 포맷팅
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timeString = `${hours}:${minutes}:${seconds}`;
    
    // 날짜 포맷팅
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateString = `${year}년 ${month}월 ${day}일`;
    
    // 요일 구하기
    const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const dayString = days[now.getDay()];
    
    // HTML 업데이트
    document.getElementById('time').textContent = timeString;
    document.getElementById('date').textContent = dateString;
    document.getElementById('day').textContent = dayString;
}

// ��씨 정보 가져오기
async function getWeatherInfo() {
    try {
        const API_KEY = '25617d7ba359b32ea1a375f5ff6d0bda';
        const city = 'Seoul';
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=kr`;
        
        const response = await axios.get(url);
        const data = response.data;
        
        // 날씨 정보 업데이트
        document.getElementById('location').textContent = '서울';
        document.getElementById('temperature').textContent = `온도: ${Math.round(data.main.temp)}°C`;
        document.getElementById('weather-desc').textContent = `날씨: ${data.weather[0].description}`;
        document.getElementById('humidity').textContent = `습도: ${data.main.humidity}%`;
        
        return { lat: data.coord.lat, lon: data.coord.lon };
    } catch (error) {
        console.error('날씨 정보를 가져오는 중 오류 발생:', error);
        document.getElementById('location').textContent = '날씨 정보를 가져올 수 없습니다.';
    }
}

// 미세먼지 정보 가져오기
async function getAirQualityInfo(coord) {
    if (!coord) return;
    
    try {
        const API_KEY = '25617d7ba359b32ea1a375f5ff6d0bda';
        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${coord.lat}&lon=${coord.lon}&appid=${API_KEY}`;
        
        const response = await axios.get(url);
        const data = response.data;
        
        // 미세먼지 정보 업데이트
        const pm10 = data.list[0].components.pm10;
        const pm25 = data.list[0].components.pm2_5;
        const aqi = data.list[0].main.aqi;
        
        document.getElementById('pm10').textContent = `미세먼지(PM10): ${pm10} μg/m³`;
        document.getElementById('pm25').textContent = `초미세먼지(PM2.5): ${pm25} μg/m³`;
        
        // 대기질 상태 표시
        let statusText = '';
        let statusClass = '';
        
        switch(aqi) {
            case 1: statusText = '매우 좋음'; statusClass = 'very-good'; break;
            case 2: statusText = '좋음'; statusClass = 'good'; break;
            case 3: statusText = '보통'; statusClass = 'moderate'; break;
            case 4: statusText = '나쁨'; statusClass = 'bad'; break;
            case 5: statusText = '매우 나쁨'; statusClass = 'very-bad'; break;
            default: statusText = '정보 없음';
        }
        
        const dustStatusElement = document.getElementById('dust-status');
        dustStatusElement.textContent = `상태: ${statusText}`;
        dustStatusElement.className = statusClass;
        
    } catch (error) {
        console.error('미세먼지 정보를 가져오는 중 오류 발생:', error);
        document.getElementById('dust-status').textContent = '미세먼지 정보를 가져올 수 없습니다.';
    }
}

// 알람 관련 변수와 함수
let alarms = [];

// 알람 소리 생성
const alarmSound = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
alarmSound.loop = true;

// 알람 �� 토글 관련 변수와 함수
function setupAlarmFormToggle() {
    const toggleBtn = document.getElementById('toggleAlarmForm');
    const alarmForm = document.getElementById('alarmForm');
    const cancelBtn = document.getElementById('cancelAlarm');

    toggleBtn.addEventListener('click', () => {
        alarmForm.classList.toggle('hidden');
        toggleBtn.textContent = alarmForm.classList.contains('hidden') 
            ? '+ 알람 추가' 
            : '- 닫기';
    });

    cancelBtn.addEventListener('click', () => {
        alarmForm.classList.add('hidden');
        toggleBtn.textContent = '+ 알람 추가';
        alarmForm.reset();
    });
}

// 알람 추가 함수 수정
function addAlarm(event) {
    event.preventDefault();
    const timeInput = document.getElementById('alarmTime').value;
    const labelInput = document.getElementById('alarmLabel').value;
    
    if (!timeInput) return;

    const [hours, minutes] = timeInput.split(':');
    const alarm = {
        id: Date.now(),
        time: timeInput,
        label: labelInput || '알람',
        hours: parseInt(hours),
        minutes: parseInt(minutes),
        enabled: true
    };

    alarms.push(alarm);
    saveAlarms();
    renderAlarms();
    
    // 폼 초기화 및 숨기기
    document.getElementById('alarmForm').reset();
    document.getElementById('alarmForm').classList.add('hidden');
    document.getElementById('toggleAlarmForm').textContent = '+ 알람 추가';
}

// 알람 삭제 함수
function deleteAlarm(id) {
    alarms = alarms.filter(alarm => alarm.id !== id);
    saveAlarms();
    renderAlarms();
}

// 알람 활성화/비활성화 토글 함수
function toggleAlarm(id) {
    const alarm = alarms.find(a => a.id === id);
    if (alarm) {
        alarm.enabled = !alarm.enabled;
        saveAlarms();
        renderAlarms();
    }
}

// 알람 목록 렌더링 함수
function renderAlarms() {
    const alarmList = document.getElementById('alarmList');
    alarmList.innerHTML = '';

    alarms.forEach(alarm => {
        const li = document.createElement('li');
        li.className = `alarm-item ${alarm.enabled ? 'enabled' : 'disabled'}`;
        li.innerHTML = `
            <span class="alarm-time">${alarm.time}</span>
            <span class="alarm-label">${alarm.label}</span>
            <div class="alarm-controls">
                <label class="switch">
                    <input type="checkbox" ${alarm.enabled ? 'checked' : ''} 
                           onchange="toggleAlarm(${alarm.id})">
                    <span class="slider round"></span>
                </label>
                <button onclick="deleteAlarm(${alarm.id})" class="delete-btn">삭제</button>
            </div>
        `;
        alarmList.appendChild(li);
    });
}

// 알람 저장 함수 (로컬 스토리지)
function saveAlarms() {
    localStorage.setItem('alarms', JSON.stringify(alarms));
}

// 알람 불러오기 함수 (로컬 스토리지)
function loadAlarms() {
    const savedAlarms = localStorage.getItem('alarms');
    if (savedAlarms) {
        alarms = JSON.parse(savedAlarms);
        renderAlarms();
    }
}

// 알람 체크 함수
function checkAlarms() {
    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();

    alarms.forEach(alarm => {
        if (alarm.enabled && 
            alarm.hours === currentHours && 
            alarm.minutes === currentMinutes && 
            now.getSeconds() === 0) {
            triggerAlarm(alarm);
        }
    });
}

// 알람 트리거 함수
function triggerAlarm(alarm) {
    alarmSound.play();
    
    // 기존 Notification 대신 커스텀 알림 창 사용
    const { ipcRenderer } = require('electron');
    ipcRenderer.send('show-notification', alarm);

    // 알람 중지 이벤트 리스너
    ipcRenderer.once('alarm-stopped', () => {
        stopAlarm();
    });

    // 다시 알림 이벤트 리스너
    ipcRenderer.once('alarm-snoozed', () => {
        stopAlarm();
        // 5분 후 다시 알림 설정
        const snoozeAlarm = {
            ...alarm,
            id: Date.now(),
            time: new Date(Date.now() + 5 * 60000)
        };
        setTimeout(() => triggerAlarm(snoozeAlarm), 5 * 60000);
    });
}

// 알람 중지 함수
function stopAlarm() {
    alarmSound.pause();
    alarmSound.currentTime = 0;
}

// ��도우 컨트롤 버튼 이벤트 핸들러
function setupWindowControls() {
    const minimizeBtn = document.getElementById('minimizeBtn');
    const closeBtn = document.getElementById('closeBtn');

    minimizeBtn.addEventListener('click', () => {
        remote.getCurrentWindow().minimize();
    });

    closeBtn.addEventListener('click', () => {
        remote.getCurrentWindow().close();
    });
}

// �� 초기화
function initApp() {
    // 시계 초기화 및 1초마다 업데이트
    updateClock();
    setInterval(updateClock, 1000);
    
    // 알람 체크 추가
    setInterval(checkAlarms, 1000);
    
    // 날씨 정보 가져오기 및 30분마다 업데이트
    getWeatherInfo().then(coord => {
        if (coord) {
            getAirQualityInfo(coord);
        }
    });
    
    setInterval(async () => {
        const coord = await getWeatherInfo();
        if (coord) {
            getAirQualityInfo(coord);
        }
    }, 1800000); // 30분

    // 알람 초기화
    loadAlarms();

    // 알람 폼 ���글 설정
    setupAlarmFormToggle();

    // 알람 폼 이벤트 리스너 등록
    document.getElementById('alarmForm').addEventListener('submit', addAlarm);

    // 알림 권한 요청
    if (Notification.permission !== 'granted') {
        Notification.requestPermission();
    }

    // ��도우 컨트롤 설정 추가
    setupWindowControls();
}

initApp();
