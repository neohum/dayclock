const axios = require('axios');

// 시간과 날짜 업데이트 함수
function updateClock() {
  const now = new Date();
  
  // 시간 포맷팅 (시:분:초)
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timeString = `${hours}:${minutes}:${seconds}`;
  
  // 날짜 포맷팅 (년월일)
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
  
  // 날짜와 요일 스타일 업데이트 - 시간과 동일한 크기로 설정
  const timeElement = document.getElementById('time');
  const dateElement = document.getElementById('date');
  const dayElement = document.getElementById('day');
  
  // 시간 요소의 스타일을 가져와서 날짜와 요일에도 적용
  if (timeElement) {
    const computedStyle = window.getComputedStyle(timeElement);
    const fontSize = computedStyle.fontSize;
    
    // 날짜와 요일 폰트 크기 설정
    if (dateElement) {
      dateElement.style.fontSize = fontSize;
      dateElement.style.fontWeight = 'bold';
      dateElement.style.marginTop = '10px';
    }
    
    if (dayElement) {
      dayElement.style.fontSize = fontSize;
      dayElement.style.fontWeight = 'bold';
      dayElement.style.marginTop = '10px';
    }
  }

  // 시간표 체크 추가
  checkSchedule();
}

// AccuWeather API를 사용하여 날씨 정보 가져오기
async function getWeatherInfo() {
  try {
    // AccuWeather API 설정
    const API_KEY = 'cNT9iIG57lbPajCCeQUJICPT6wuwx9Ad';
    const LOCATION_KEY = '226081'; // 서울의 위치 코드
    
    // 현재 날씨 정보 가져오기
    const weatherUrl = `https://dataservice.accuweather.com/currentconditions/v1/${LOCATION_KEY}?apikey=${API_KEY}&language=ko-kr&details=true`;
    
    const weatherResponse = await axios.get(weatherUrl);
    const weatherData = weatherResponse.data[0];
    
    // 날씨 정보 업데이트
    document.getElementById('location').textContent = '서울';
    document.getElementById('temperature').textContent = `온도: ${Math.round(weatherData.Temperature.Metric.Value)}°C`;
    document.getElementById('weather-desc').textContent = `날씨: ${weatherData.WeatherText}`;
    document.getElementById('humidity').textContent = `습도: ${weatherData.RelativeHumidity}%`;
    
    // 날씨에 따른 배경 설정
    setWeatherBackground(weatherData.WeatherText);
    
    return { lat: 37.5665, lon: 126.9780 }; // 서울의 위도, 경도
  } catch (error) {
    console.error('AccuWeather API 오류:', error);
    // OpenWeatherMap API로 대체
    await getOpenWeatherData();
    return { lat: 37.5665, lon: 126.9780 };
  }
}

// OpenWeatherMap API를 사용한 ��씨 정보 가져오기 (대체용)
async function getOpenWeatherData() {
  try {
    const API_KEY = '90b425968c52c6489f0ea8975b554c19'; // OpenWeatherMap API 키로 변경
    const url = `https://api.openweathermap.org/data/2.5/weather?q=Seoul&appid=${API_KEY}&units=metric&lang=kr`;
    
    const response = await axios.get(url);
    const data = response.data;
    
    // 날씨 정보 업데이트
    document.getElementById('location').textContent = '서울';
    document.getElementById('temperature').textContent = `온도: ${Math.round(data.main.temp)}°C`;
    document.getElementById('weather-desc').textContent = `날씨: ${data.weather[0].description}`;
    document.getElementById('humidity').textContent = `습도: ${data.main.humidity}%`;
    
    // 날씨에 따른 배경 설정
    const weatherId = data.weather[0].id;
    let weatherText = '';
    
    if (weatherId >= 200 && weatherId < 300) {
      weatherText = '번개';
    } else if (weatherId >= 300 && weatherId < 600) {
      weatherText = '비';
    } else if (weatherId >= 600 && weatherId < 700) {
      weatherText = '눈';
    } else if (weatherId >= 700 && weatherId < 800) {
      weatherText = '안개';
    } else if (weatherId === 800) {
      weatherText = '맑음';
    } else if (weatherId > 800) {
      weatherText = '구름';
    }
    
    setWeatherBackground(weatherText);
    
  } catch (error) {
    console.error('OpenWeatherMap 날씨 정보를 가져오는 중 오류 발생:', error);
    document.getElementById('location').textContent = '날씨 정보를 가져올 수 없습니다.';
    setWeatherBackground('default');
  }
}

// 미세먼지 정보 가져오기
async function getAirQualityInfo(coord) {
  if (!coord) return;
  
  try {
    const API_KEY = '90b425968c52c6489f0ea8975b554c19'; // OpenWeatherMap API 키로 변경
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${coord.lat}&lon=${coord.lon}&appid=${API_KEY}`;
    
    const response = await axios.get(url);
    const data = response.data;
    
    // 미세먼지 정보 업데이트
    const pm10 = data.list[0].components.pm10;
    const pm25 = data.list[0].components.pm2_5;
    const aqi = data.list[0].main.aqi;
    
    document.getElementById('pm10').textContent = `미세먼지(PM10): ${pm10} μg/m³`;
    document.getElementById('pm25').textContent = `초미세먼지(PM2.5): ${pm25} μg/m³`;
    
    // 미세먼지 상태 표시
    let statusText = '';
    let statusClass = '';
    
    switch(aqi) {
      case 1:
        statusText = '매우 좋음';
        statusClass = 'good';
        break;
      case 2:
        statusText = '좋음';
        statusClass = 'good';
        break;
      case 3:
        statusText = '보통';
        statusClass = 'moderate';
        break;
      case 4:
        statusText = '나쁨';
        statusClass = 'bad';
        break;
      case 5:
        statusText = '매우 나쁨';
        statusClass = 'very-bad';
        break;
      default:
        statusText = '정보 없음';
    }
    
    const dustStatusElement = document.getElementById('dust-status');
    dustStatusElement.textContent = `상태: ${statusText}`;
    dustStatusElement.className = statusClass;
    
  } catch (error) {
    console.error('미세먼지 정보를 가져오는 중 오류 발생:', error);
    document.getElementById('dust-status').textContent = '미세먼지 정보를 가져올 수 없습니다.';
  }
}

// 날씨에 따른 배경 이미지 설정
function setWeatherBackground(weatherText) {
  let backgroundImage = '';
  
  if (weatherText.includes('비') || weatherText.includes('소나기')) {
    backgroundImage = 'url("assets/rainy.jpg")';
  } else if (weatherText.includes('맑음')) {
    backgroundImage = 'url("assets/sunny.jpg")';
  } else if (weatherText.includes('구름')) {
    backgroundImage = 'url("assets/cloudy.jpg")';
  } else if (weatherText.includes('눈')) {
    backgroundImage = 'url("assets/snowy.jpg")';
  } else if (weatherText.includes('안개') || weatherText.includes('연무')) {
    backgroundImage = 'url("assets/foggy.jpg")';
  } else if (weatherText.includes('번개') || weatherText.includes('뇌우')) {
    backgroundImage = 'url("assets/thunder.jpg")';
  } else {
    backgroundImage = 'url("assets/default.jpg")';
  }
  
  // 배경 이미지 적용
  document.body.style.backgroundImage = backgroundImage;
  document.body.style.backgroundSize = 'cover';
  document.body.style.backgroundPosition = 'center';
  document.body.style.backgroundRepeat = 'no-repeat';
}

// �� 초기화 함수
function initApp() {
  // ��업 스타일 추가
  addPopupStyles();
  
  // ��래그 기능 추가
  addDragFeature();
  
  // 수업 시간 알림 UI 생성
  createClassScheduleUI();
  
  // 알림 권한 요청
  if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
    Notification.requestPermission();
  }
  
  // 시계 초기화 및 1초마다 업데이트
  updateClock();
  setInterval(updateClock, 1000);
  
  // 날씨 정보 가져오기
  getWeatherInfo().then(coord => {
    if (coord) {
      getAirQualityInfo(coord);
    }
  });
}

// �� 시작
document.addEventListener('DOMContentLoaded', initApp);

// 배경 투명도 슬라이더 생성 함수
function createBackgroundOpacitySlider() {
  // 이미 존재하는 경우 생성하지 않음
  if (document.getElementById('bg-opacity-control')) return;
  
  // 슬라이더 컨테이너 생성
  const sliderContainer = document.createElement('div');
  sliderContainer.id = 'bg-opacity-control';
  sliderContainer.className = 'opacity-control';
  sliderContainer.style.position = 'absolute';
  sliderContainer.style.bottom = '20px';
  sliderContainer.style.right = '20px';
  sliderContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.2)';
  sliderContainer.style.padding = '10px 15px';
  sliderContainer.style.borderRadius = '10px';
  sliderContainer.style.display = 'flex';
  sliderContainer.style.alignItems = 'center';
  sliderContainer.style.zIndex = '1000';
  
  // 라벨 생성
  const label = document.createElement('label');
  label.textContent = '배경 투명도: ';
  label.style.color = 'white';
  label.style.marginRight = '10px';
  label.style.fontSize = '14px';
  
  // 슬라이더 생성
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '1';
  slider.step = '0.01';
  slider.value = '0.8'; // 초기값 (0.8 = 80% 불투명 = 20% 투명)
  slider.style.width = '120px';
  
  // 값 표시 요소
  const valueDisplay = document.createElement('span');
  valueDisplay.textContent = '20%'; // 초기 투명도 표시
  valueDisplay.style.color = 'white';
  valueDisplay.style.marginLeft = '10px';
  valueDisplay.style.fontSize = '14px';
  valueDisplay.style.width = '40px';
  
  // ��라이더 이벤트 리스너
  slider.addEventListener('input', function() {
    const opacity = parseFloat(this.value);
    const transparencyPercentage = Math.round((1 - opacity) * 100);
    
    // 배경 오버레이 ��명도 업데이트
    const overlay = document.getElementById('background-overlay');
    if (overlay) {
      overlay.style.backgroundColor = `rgba(0, 0, 0, ${opacity})`;
    }
    
    // 패널 투명도도 함께 업데이트 (더 투명하게 조정)
    const container = document.querySelector('.container');
    const leftPanel = document.querySelector('.left-panel');
    const rightPanel = document.querySelector('.right-panel');
    
    if (container) {
      container.style.backgroundColor = `rgba(0, 0, 0, ${Math.min(0.2, opacity + 0.1)})`;
    }
    
    if (leftPanel) {
      leftPanel.style.backgroundColor = `rgba(30, 30, 30, ${Math.min(0.3, opacity + 0.2)})`;
    }
    
    if (rightPanel) {
      rightPanel.style.backgroundColor = `rgba(45, 45, 45, ${Math.min(0.3, opacity + 0.2)})`;
    }
    
    // 투명도 퍼센트 표시 ��데이트
    valueDisplay.textContent = `${transparencyPercentage}%`;
    
    // 로컬 ��토리지에 설정 저장
    localStorage.setItem('backgroundOpacity', opacity);
  });
  
  // 요소들을 컨테이너에 추가
  sliderContainer.appendChild(label);
  sliderContainer.appendChild(slider);
  sliderContainer.appendChild(valueDisplay);
  
  // 컨테이너를 body에 추가
  document.body.appendChild(sliderContainer);
  
  // 저장된 투명도 설정이 있으면 적용
  const savedOpacity = localStorage.getItem('backgroundOpacity');
  if (savedOpacity !== null) {
    slider.value = savedOpacity;
    // 저장된 값으로 이벤트 트리거
    const event = new Event('input');
    slider.dispatchEvent(event);
  }
}

// 수업 시간표 설정
const SCHEDULE = {
  // '1': { start: '09:00', end: '09:50' },
  // '2': { start: '10:00', end: '10:50' },
  // '3': { start: '11:00', end: '11:50' },
  // '4': { start: '12:00', end: '12:50' },
  // '5': { start: '13:00', end: '13:50' },
  // '6': { start: '14:00', end: '14:50' },
  '1': { start: '09:01', end: '09:02' },
  '2': { start: '09:03', end: '09:04' },
  '3': { start: '09:05', end: '09:06' },
  '4': { start: '09:07', end: '09:08' },
  '5': { start: '09:09', end: '09:10' },
  '6': { start: '09:11', end: '09:12' },
  '7': { start: '09:13', end: '09:14' },
  '8': { start: '09:15', end: '09:16' },
};

// 선택된 교시들을 저장할 변수
let selectedPeriods = new Set();

// 알림 설정을 위한 UI 생성
function createClassScheduleUI() {
  // 이미 존재하는 컨테이너가 있다면 제거
  const existingContainer = document.getElementById('schedule-container');
  if (existingContainer) {
    existingContainer.remove();
  }

  const container = document.createElement('div');
  container.id = 'schedule-container';
  container.style.position = 'fixed';
  container.style.right = '20px';
  container.style.top = '20px';
  container.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
  container.style.padding = '15px';
  container.style.borderRadius = '10px';
  container.style.color = 'white';
  container.style.zIndex = '1000';
  // 드래그 방지
  container.style.webkitAppRegion = 'no-drag';

  const title = document.createElement('h3');
  title.textContent = '수업 시간 알림 설정';
  title.style.marginBottom = '10px';
  container.appendChild(title);

  // 저장된 설정 불러오기
  try {
    const savedSettings = localStorage.getItem('selectedPeriods');
    if (savedSettings) {
      selectedPeriods = new Set(JSON.parse(savedSettings).map(String));
    }
  } catch (e) {
    console.error('저장된 설정을 불러오는 중 오류 발생:', e);
    selectedPeriods = new Set();
  }

  // 교시 선택 체크박스 생성
  Object.keys(SCHEDULE).forEach(period => {
    const wrapper = document.createElement('div');
    wrapper.style.marginBottom = '5px';
    wrapper.style.cursor = 'pointer';
    wrapper.style.webkitAppRegion = 'no-drag';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `period-${period}`;
    checkbox.value = period;
    checkbox.style.cursor = 'pointer';
    checkbox.style.webkitAppRegion = 'no-drag';
    
    // 저장된 설정에 따라 체크박스 상태 설정
    checkbox.checked = selectedPeriods.has(String(period));

    const label = document.createElement('label');
    label.htmlFor = `period-${period}`;
    label.textContent = ` ${period}교시 (${SCHEDULE[period].start}-${SCHEDULE[period].end})`;
    label.style.marginLeft = '5px';
    label.style.cursor = 'pointer';
    label.style.webkitAppRegion = 'no-drag';

    // 체크박스 클릭 이벤트
    wrapper.addEventListener('click', (e) => {
      // 이벤트 전파 중지
      e.stopPropagation();
      
      // 체크박스 상태 토글
      checkbox.checked = !checkbox.checked;
      
      const periodValue = String(period);
      if (checkbox.checked) {
        selectedPeriods.add(periodValue);
        console.log(`Added period ${periodValue}`);
      } else {
        selectedPeriods.delete(periodValue);
        console.log(`Removed period ${periodValue}`);
      }
      
      // 설정을 로컬 스토리지에 저장
      saveScheduleSettings();
      
      // 현재 선택된 교시들 출력 (디버깅용)
      console.log('Currently selected periods:', [...selectedPeriods]);
    });

    // 체크박스 자체의 클릭 이벤트
    checkbox.addEventListener('click', (e) => {
      // 이벤트 전파 중지
      e.stopPropagation();
    });

    wrapper.appendChild(checkbox);
    wrapper.appendChild(label);
    container.appendChild(wrapper);
  });

  document.body.appendChild(container);
}

// 스케줄 설정을 로컬 스토리지에 저장하는 함수
function saveScheduleSettings() {
  try {
    const settingsArray = Array.from(selectedPeriods);
    localStorage.setItem('selectedPeriods', JSON.stringify(settingsArray));
    console.log('Settings saved:', settingsArray);
  } catch (e) {
    console.error('설정 저장 중 오류 발생:', e);
  }
}

// 시간 문자열을 Date 객체로 변환
function timeStringToDate(timeStr) {
  const now = new Date();
  const [hours, minutes] = timeStr.split(':').map(Number);
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
}

// 알림 소리 재생 함수
function playNotificationSound(type) {
  const audio = new Audio();
  audio.src = type === '수업' ? 'assets/class-start.mp3' : '';
  
  // 소리 재생 시작
  audio.play().catch(error => console.error('알림 소리 재생 실패:', error));
  
  // 5초 후에 소리 중지
  setTimeout(() => {
    audio.pause();
    audio.currentTime = 0;
  }, 3000);
}

// ��업 ��타일 추가
function addPopupStyles() {
  const styleElement = document.createElement('style');
  styleElement.textContent = `
    .schedule-popup {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background-color: rgba(0, 0, 0, 0.9);
      padding: 20px;
      border-radius: 10px;
      color: white;
      text-align: center;
      z-index: 1000;
      animation: fadeInOut 3s forwards;
      box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
    }

    .schedule-popup h2 {
      font-size: 24px;
      margin-bottom: 10px;
    }

    .schedule-popup p {
      font-size: 18px;
      margin: 5px 0;
    }

    @keyframes fadeInOut {
      0% { opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { opacity: 0; }
    }
  `;
  document.head.appendChild(styleElement);
}

// 팝업 표시 함수
function showPopup(period, type) {
 // 기존 팝업 제거
  const existingPopup = document.querySelector('.schedule-popup');
  if (existingPopup) {
    existingPopup.remove();
  }

  const popup = document.createElement('div');
  popup.className = 'schedule-popup';

  const title = document.createElement('h2');
  title.textContent = type === '수업' ? '🔔 수업 시작' : '⏰ 쉬는 시간';

  const periodText = document.createElement('p');
  periodText.textContent = `${period}교시 ${type}`;

  const timeText = document.createElement('p');
  const scheduleItem = SCHEDULE[period];
  timeText.textContent = type === '수업' ? 
    `${scheduleItem.start} ~ ${scheduleItem.end}` :
    `다음 수업 시작: ${SCHEDULE[Number(period) + 1]?.start || '종례'}`;

  popup.appendChild(title);
  popup.appendChild(periodText);
  popup.appendChild(timeText);

  document.body.appendChild(popup);

  // 3초 후 팝업 제거
  setTimeout(() => {
    popup.remove();
  }, 3000);
}

// 알림 표시 함수
function showNotification(period, type) {
  // 선택된 교시에 대해서만 알림 표시
  if (!selectedPeriods.has(String(period))) return;

  // 팝업 표시
  showPopup(period, type);

  // 브라우저 알림 옵션
  const options = {
    body: `${period}교시 ${type} 시작`,
    icon: 'assets/notification-icon.png'
  };

  if (Notification.permission === 'granted') {
    new Notification('수업 시간 알림', options);
    playNotificationSound(type);
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        new Notification('수업 시간 알림', options);
        playNotificationSound(type);
      }
    });
  }
}

// 시간표 체크 함수 수정
function checkSchedule() {
  const now = new Date();
  const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                     now.getMinutes().toString().padStart(2, '0');

  // 선택된 교시에 대해서만 알림 체크
  selectedPeriods.forEach(period => {
    const scheduleItem = SCHEDULE[period];
    
    // 수업 시작 알림
    if (currentTime === scheduleItem.start) {
      showNotification(period, '수업');
    }
    
    // 쉬는시간 시작 알림
    if (currentTime === scheduleItem.end) {
      showNotification(period, '쉬는시간');
    }
  });
}

// ��래그 기능 추가
function addDragFeature() {
  const container = document.querySelector('.container');
  if (!container) return;

  let isDragging = false;
  let currentX;
  let currentY;
  let initialX;
  let initialY;

  // 드래그 가능한 영역 스타일 추가
  container.style.cursor = 'move';
  container.style.userSelect = 'none';
  container.style.webkitAppRegion = 'drag';

  // 입력 요소들은 드래그되지 않도록 설정
  const nonDraggableElements = document.querySelectorAll('input, select, button');
  nonDraggableElements.forEach(element => {
    element.style.webkitAppRegion = 'no-drag';
  });
}
