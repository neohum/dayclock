const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  // 브라우저 창 생성
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    transparent: true, // 투명 배경 활성화
    frame: false, // 프레임 제거 (타이틀 바 없애기)
    backgroundColor: '#00000000', // 투명 배경색
    movable: true // 창 이동 가능하도록 설정
  });

  // index.html 로드
  mainWindow.loadFile('index.html');
  
  // 개발자 도구 열기 (개발 중에만 사용)
  // mainWindow.webContents.openDevTools();
}

// Electron이 준비되면 창 생성
app.whenReady().then(() => {
  createWindow();
  
  app.on('activate', function () {
    // macOS에서는 dock 아이콘 클릭 시 창이 없으면 다시 생성
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// 모든 창이 닫히면 앱 종료
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
