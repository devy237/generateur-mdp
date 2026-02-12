const { app, BrowserWindow, Menu, Tray } = require('electron');
const path = require('path');

let mainWindow;
let tray = null;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 700,
        minWidth: 400,
        minHeight: 500,
        icon: path.join(__dirname, 'icon-512.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false
        },
        backgroundColor: '#0a0a0f',
        titleBarStyle: 'default',
        autoHideMenuBar: true,
        show: false,
        frame: true,
        transparent: false,
        hasShadow: true,
        thickFrame: true
    });

    // Charger l'application
    mainWindow.loadFile('index.html');

    // Désactiver le menu par défaut
    Menu.setApplicationMenu(null);

    // Afficher quand prêt
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // Développement : ouvrir les DevTools
        // mainWindow.webContents.openDevTools();
    });

    // Gestion de la fermeture
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Créer le tray (icône dans la barre système)
    createTray();
}

function createTray() {
    if (process.platform === 'linux') {
        // Sur Linux, le tray peut ne pas être supporté
        return;
    }
    
    tray = new Tray(path.join(__dirname, 'icon-512.png'));
    
    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Afficher',
            click: () => {
                if (mainWindow) mainWindow.show();
            }
        },
        {
            label: 'Générer un mot de passe',
            click: () => {
                if (mainWindow) {
                    mainWindow.show();
                    mainWindow.webContents.executeJavaScript('passwordGenerator.generate()');
                }
            }
        },
        { type: 'separator' },
        {
            label: 'Quitter',
            click: () => {
                app.quit();
            }
        }
    ]);
    
    tray.setToolTip('Générateur de MDP');
    tray.setContextMenu(contextMenu);
    
    tray.on('click', () => {
        if (mainWindow) {
            if (mainWindow.isVisible()) {
                mainWindow.hide();
            } else {
                mainWindow.show();
            }
        }
    });
}

// Gestionnaires d'événements Electron
app.whenReady().then(() => {
    createWindow();
    
    app.on('activate', () => {
        if (mainWindow === null) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Empêcher les nouvelles fenêtres
app.on('web-contents-created', (event, contents) => {
    contents.setWindowOpenHandler(() => {
        return { action: 'deny' };
    });
    
    // Sécurité : désactiver les fonctionnalités dangereuses
    contents.on('will-navigate', (event, navigationUrl) => {
        event.preventDefault();
    });
});

// Gestion des erreurs
process.on('uncaughtException', (error) => {
    console.error('Erreur non capturée:', error);
});

// Mode single instance (une seule instance de l'app)
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });
}
