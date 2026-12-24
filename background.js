const MENU_ID = "download-with-dl";
const HOST_NAME = "com.local.desktop_download";
const DEFAULT_COMMAND = "/opt/homebrew/bin/aria2c -x 16 -s 16 -d ~/Desktop {url}";
const ports = new Map();

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "aria2c-download",
    contexts: ["link"]
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== MENU_ID || !info.linkUrl) return;

  chrome.storage.sync.get({ command: DEFAULT_COMMAND }, (settings) => {
    console.log("Connecting to native host", HOST_NAME, info.linkUrl);
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const port = chrome.runtime.connectNative(HOST_NAME);
    ports.set(id, port);
    port.onDisconnect.addListener(() => {
      if (chrome.runtime.lastError) console.error("Native host error:", chrome.runtime.lastError.message);
      else console.log("Native host disconnected without a Chrome error");
    });
    console.log("Sending URL to native host");
    port.onMessage.addListener((message) => updateJob(message));
    port.postMessage({ id, command: settings.command, url: info.linkUrl });
  });
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "cancel" && ports.has(message.id)) ports.get(message.id).postMessage({ type: "cancel", id: message.id });
});

function updateJob(message) {
  chrome.storage.local.get({ jobs: {} }, ({ jobs }) => {
    const job = jobs[message.id] || { id: message.id };
    Object.assign(job, message, { updated: Date.now() });
    if (["completed", "failed", "cancelled"].includes(message.type)) job.done = true;
    if (["completed", "failed", "cancelled"].includes(message.type)) ports.delete(message.id);
    jobs[message.id] = job;
    chrome.storage.local.set({ jobs });
    if (message.type === "progress") chrome.action.setBadgeText({ text: `${Math.round(message.percent)}%` });
    if (message.type === "completed") chrome.action.setBadgeText({ text: "✓" });
  });
}
