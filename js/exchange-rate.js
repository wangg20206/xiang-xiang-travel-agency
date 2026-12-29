(() => {
  const value = document.getElementById("jpy-rate");
  const time = document.getElementById("last-updated");
  if (!value || !time) return;

  async function refresh() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let delay = 3600000;
    try {
      const response = await fetch("https://open.er-api.com/v6/latest/TWD", {
        signal: controller.signal, credentials: "omit"
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      const rate = data.rates?.JPY;
      const updated = data.time_last_update_unix;
      if (data.result !== "success" || data.base_code !== "TWD" ||
          !Number.isFinite(rate) || rate <= 0 || !Number.isFinite(updated) || updated <= 0) {
        throw new Error("Invalid exchange rate");
      }
      const stamp = new Intl.DateTimeFormat("zh-TW", {
        timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).format(updated * 1000);
      const amount = document.createElement("span");
      amount.style.color = "#ffeb3b";
      amount.textContent = rate.toFixed(3);
      value.replaceChildren("1 TWD = ", amount, " JPY");
      time.textContent = "台灣時間 " + stamp + " 更新";
      if (Number.isFinite(data.time_next_update_unix)) {
        delay = Math.max(delay, Math.min(86400000, data.time_next_update_unix * 1000 - Date.now() + 60000));
      }
    } catch {
      value.textContent = "暫時無法取得匯率";
      time.textContent = "請稍後再試";
    } finally {
      clearTimeout(timer);
      setTimeout(refresh, delay);
    }
  }
  refresh();
})();
