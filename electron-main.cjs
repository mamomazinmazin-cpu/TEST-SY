const { app, BrowserWindow } = require("electron");
const path = require("path");
const { fork } = require("child_process");

let mainWindow = null;
let serverProcess = null;

// Starts the Express production server in a background child process
function startExpressServer() {
  const serverPath = path.join(__dirname, "dist", "server.cjs");
  
  // Set default environmental PORT to 3000 if not chosen
  const PORT = process.env.PORT || 3000;
  
  console.log(`Starting background Express server at: ${serverPath} on port ${PORT}`);
  
  serverProcess = fork(serverPath, [], {
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: PORT.toString()
    }
  });

  serverProcess.on("close", (code) => {
    console.log(`Express server exited with code ${code}`);
  });

  serverProcess.on("error", (err) => {
    console.error("Express server error:", err);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "صانع الاختبارات السوري الشامل",
    icon: path.join(__dirname, "public", "icon.ico"), // Windows application icon
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Load the running express instance
  mainWindow.loadURL("http://localhost:3000");

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// App lifecycle actions
app.whenReady().then(() => {
  startExpressServer();
  
  // Give Express small breathing room to boot up before showing window
  setTimeout(() => {
    createWindow();
  }, 1200);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  // Gracefully terminate the child process background server
  if (serverProcess) {
    serverProcess.kill();
  }
  if (process.platform !== "darwin") {
    app.quit();
  }
});
