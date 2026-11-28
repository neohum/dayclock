const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow = null;
let notificationWindow = null;

// 개발 모드 확인
const isDev = process.env.NODE_ENV === 'development';

// 앱 자동 실행 설정
function setAutoLaunch() {
  if (process.platform === 'win32') {
    // Windows
    app.setLoginItemSettings({
      openAtLogin: true,
      path: process.execPath,
      args: []
    });
  } else if (process.platform === 'darwin') {
    // macOS
    app.setLoginItemSettings({
      openAtLogin: true,
      openAsHidden: true
    });
  } else if (process.platform === 'linux') {
    // Linux
    const fs = require('fs');
    const os = require('os');
    const desktopEntry = `[Desktop Entry]
Name=${app.getName()}
Exec=${process.execPath}
Type=Application
Terminal=false
X-GNOME-Autostart-enabled=true`;
    
    const autostartDir = path.join(os.homedir(), '.config', 'autostart');
    const autostartFile = path.join(autostartDir, `${app.getName()}.desktop`);

    try {
      if (!fs.existsSync(autostartDir)) {
        fs.mkdirSync(autostartDir, { recursive: true });
      }
      fs.writeFileSync(autostartFile, desktopEntry);
    } catch (error) {
      console.error('Failed to create autostart entry:', error);
    }
  }
}

// 자동 실행 해제 함수 (필요한 경우 사용)
function disableAutoLaunch() {
  if (process.platform === 'win32' || process.platform === 'darwin') {
    app.setLoginItemSettings({
      openAtLogin: false
    });
  } else if (process.platform === 'linux') {
    const fs = require('fs');
    const os = require('os');
    const autostartFile = path.join(os.homedir(), '.config', 'autostart', `${app.getName()}.desktop`);
    
    try {
      if (fs.existsSync(autostartFile)) {
        fs.unlinkSync(autostartFile);
      }
    } catch (error) {
      console.error('Failed to remove autostart entry:', error);
    }
  }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 300,  // 너비 축소
        height: 150, // 높이를 시계와 날짜만 표시되도록 조정
        frame: false,
        transparent: true,
        resizable: false,
        alwaysOnTop: true, // 항상 최상단에 표시
        skipTaskbar: false, // 작업 표시줄에는 표시
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    // 화면 우측 상단에 위치시키기
    const { width } = require('electron').screen.getPrimaryDisplay().workAreaSize;
    mainWindow.setPosition(width - 320, 10);

    mainWindow.loadFile('index.html');
}

// ��이 준비되면 윈도우 생성 및 자동 실행 설정
app.whenReady().then(() => {
  createWindow();
  setAutoLaunch();
});

// 모든 창이 닫혔을 때 앱 종료
app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// 단일 인스턴스 락
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

// 앱 종료 전 정리 작업
app.on('before-quit', () => {
  if (mainWindow) {
    mainWindow.removeAllListeners('close');
    mainWindow.close();
  }
});

function createNotificationWindow(alarmData) {
    // 기존 알림 창이 있다면 닫기
    if (notificationWindow) {
        notificationWindow.close();
    }

    // 새 알림 창 생성
    notificationWindow = new BrowserWindow({
        width: 300,
        height: 120,
        frame: false,
        transparent: true,
        resizable: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    // 화면 우측 하단에 위치시키기
    const { width, height } = require('electron').screen.getPrimaryDisplay().workAreaSize;
    notificationWindow.setPosition(width - 320, height - 140);

    notificationWindow.loadFile('notification.html');
    
    notificationWindow.webContents.on('did-finish-load', () => {
        notificationWindow.webContents.send('alarm-data', alarmData);
    });
}

// IPC 이벤트 핸들러 추가
const { ipcMain } = require('electron');

ipcMain.on('show-notification', (event, alarmData) => {
    createNotificationWindow(alarmData);
});

ipcMain.on('stop-alarm', () => {
    if (notificationWindow) {
        notificationWindow.close();
        notificationWindow = null;
    }
    // 메인 윈도우에 알람 중지 메시지 전송
    mainWindow.webContents.send('alarm-stopped');
});

ipcMain.on('snooze-alarm', () => {
    if (notificationWindow) {
        notificationWindow.close();
        notificationWindow = null;
    }
    // 메인 윈도우에 알람 다시 알림 메시지 전송
    mainWindow.webContents.send('alarm-snoozed');
});
