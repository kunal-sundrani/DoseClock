import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import process from "node:process";

const rootDir = process.cwd();
const backendDir = path.join(rootDir, "backend");
const frontendDir = path.join(rootDir, "frontend");
const isWin = process.platform === "win32";
const backendPort = Number(process.env.PORT || 8081);
const healthUrl = `http://localhost:${backendPort}/api/health`;

const children = [];
let shuttingDown = false;

async function isBackendHealthy() {
  try {
    const res = await fetch(healthUrl, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.status === "UP" && data?.service === "DoseClock Backend";
  } catch {
    return false;
  }
}

function isPortListening(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host: "127.0.0.1" });
    socket.setTimeout(800);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function killTree(child) {
  if (!child || child.killed || child.exitCode !== null) return;
  if (isWin) {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) killTree(child);
  setTimeout(() => process.exit(code), 300);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

async function waitForBackend(backend, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (shuttingDown || backend.exitCode !== null) return false;
    if (await isBackendHealthy()) return true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

async function main() {
  const alreadyUp = await isBackendHealthy();

  if (alreadyUp) {
    console.log(`[doseclock] Backend already healthy at ${healthUrl}`);
  } else {
    if (await isPortListening(backendPort)) {
      console.error(
        `[doseclock] Port ${backendPort} is already in use by another process that did not pass ${healthUrl}. Stop that process or set PORT=<free-port> before running npm run dev.`,
      );
      process.exit(1);
    }
    console.log(`[doseclock] Starting backend on port ${backendPort}...`);
    const gradleCmd = isWin ? "cmd.exe" : "./gradlew";
    const gradleArgs = isWin
      ? ["/c", "gradlew.bat", "bootRun", "--no-daemon", "--no-watch-fs"]
      : ["bootRun", "--no-daemon", "--no-watch-fs"];

    const backend = spawn(gradleCmd, gradleArgs, {
      cwd: backendDir,
      stdio: "inherit",
      env: { ...process.env, PORT: String(backendPort) },
    });
    children.push(backend);
    backend.on("exit", (code) => {
      if (!shuttingDown && code && code !== 0) {
        console.error(`[doseclock] Backend exited with code ${code}`);
        shutdown(code);
      }
    });

    console.log(`[doseclock] Waiting for backend at ${healthUrl}...`);
    const ready = await waitForBackend(backend);
    if (shuttingDown || backend.exitCode !== null) return;
    if (ready) {
      console.log(`[doseclock] Backend ready at ${healthUrl}`);
    } else {
      console.warn(`[doseclock] Backend still starting; starting frontend anyway (it will auto-retry).`);
    }
  }

  console.log("[doseclock] Starting frontend on http://localhost:3000...");
  const npmCmd = isWin ? "cmd.exe" : "npm";
  const npmArgs = isWin ? ["/c", "npm", "run", "dev"] : ["run", "dev"];

  const frontend = spawn(npmCmd, npmArgs, {
    cwd: frontendDir,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || `http://localhost:${backendPort}/api`,
    },
  });
  children.push(frontend);
  frontend.on("exit", (code) => {
    if (!shuttingDown) shutdown(code ?? 0);
  });
}

main();
