const DEFAULT_COMMAND = "/opt/homebrew/bin/aria2c -x 16 -s 16 -d ~/Desktop {url}";
const command = document.getElementById("command");
const status = document.getElementById("status");

chrome.storage.sync.get({ command: DEFAULT_COMMAND }, (settings) => {
  command.value = settings.command;
});

document.getElementById("save").addEventListener("click", () => {
  const value = command.value.trim();
  if (!value.includes("{url}")) {
    status.textContent = " Add {url} to the command.";
    return;
  }
  chrome.storage.sync.set({ command: value }, () => {
    status.textContent = " Saved";
    setTimeout(() => { status.textContent = ""; }, 1500);
  });
});
