function render(jobs) {
  const root = document.getElementById("jobs");
  const list = Object.values(jobs).sort((a, b) => b.updated - a.updated);
  root.innerHTML = list.length ? list.map((j) => {
    const pct = Math.round(j.percent || 0); const status = j.type === "completed" ? "Complete" : j.type === "failed" ? `Failed${j.error ? `: ${j.error}` : ""}` : `${pct}% · ${j.speed || "starting"}${j.eta ? ` · ETA ${j.eta}` : ""}`;
    const cancel = !j.done && j.type !== "failed" ? `<button data-cancel="${j.id}">Cancel</button>` : "";
    return `<div class="job"><div>${j.url}</div><div>${status} ${cancel}</div><div class="bar"><div class="fill" style="width:${pct}%"></div></div></div>`;
  }).join("") : "No downloads yet.";
}
function refresh() { chrome.storage.local.get({ jobs: {} }, ({ jobs }) => render(jobs)); }
document.addEventListener("click", (event) => { const id = event.target.dataset.cancel; if (id) chrome.runtime.sendMessage({ type: "cancel", id }); });
document.getElementById("clear").addEventListener("click", () => {
  chrome.storage.local.get({ jobs: {} }, ({ jobs }) => {
    const active = Object.fromEntries(Object.entries(jobs).filter(([, job]) => !job.done));
    chrome.storage.local.set({ jobs: active });
  });
});
refresh(); setInterval(refresh, 1000);
