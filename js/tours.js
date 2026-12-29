const familyTrip = {
  show: "TRUE", sort_order: -1, link: "2027深圳香港.html",
  title: "深圳 × 香港｜老街與維港", days: "五天四夜",
  description: "東門逛街、華強北尋寶、甘坑吃客家菜，最後一天散步維港。",
  image: "images/shenzhen.svg", price: "每人約 NT$14,182"
};

function currentTours(tours) {
  return [familyTrip, ...tours.filter(t => {
    let link = t.link || "";
    try { link = decodeURIComponent(link); } catch {}
    return !/2026山陽\.html|2027深圳香港\.html/.test(link) &&
      !/山[陽羊].*京都|深圳.*香港/.test(t.title || "");
  })];
}

function csvToArray(csvText) {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];

  const headers = lines[0]
    .split(",")
    .map(h => h.trim().replace(/^"|"$/g, ""));

  return lines.slice(1).map(line => {
    const values = line.match(/(".*?"|[^",\n]+|(?<=,)(?=,)|(?<=,)$)/g) || [];
    const row = {};

    headers.forEach((header, index) => {
      row[header] = (values[index] || "").trim().replace(/^"|"$/g, "");
    });

    return row;
  });
}

function renderTours(data) {
  const container = document.getElementById("tour-list");
  if (!container) return;

  container.innerHTML = "";
  document.getElementById("tour-pagination")?.remove();

  const visibleTours = data
    .filter(tour => String(tour.show).toUpperCase() === "TRUE")
    .sort((a, b) => Number(a.sort_order || 999) - Number(b.sort_order || 999));

  if (visibleTours.length === 0) {
    container.innerHTML = "<p>目前沒有可顯示的行程。</p>";
    return;
  }

  visibleTours.forEach(tour => {
    const card = document.createElement("div");
    card.className = "tour-card";

    card.innerHTML = `
      <img src="${tour.image}" alt="${tour.title}" class="tour-card-image">
      <div class="tour-card-body">
        <h3>${tour.title}</h3>
        <p class="tour-meta">${tour.days}｜${tour.price}</p>
        <p class="tour-description">${tour.description}</p>
        <a href="${tour.link}" class="tour-link">查看行程</a>
      </div>
    `;

    container.appendChild(card);
  });

  setupTourPagination(container);
}

function setupTourPagination(container) {
  const cards = [...container.querySelectorAll(".tour-card")];
  if (!cards.length) return;

  const pagination = document.createElement("div");
  pagination.id = "tour-pagination";
  pagination.className = "tour-pagination";
  pagination.setAttribute("aria-label", "精選行程頁面");

  cards.forEach((card, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "tour-pagination-dot";
    dot.setAttribute("aria-label", `前往第 ${index + 1} 個精選行程`);
    if (index === 0) dot.classList.add("active");

    dot.addEventListener("click", () => {
      card.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    });

    pagination.appendChild(dot);
  });

  container.insertAdjacentElement("afterend", pagination);

  let frameId;
  container.addEventListener("scroll", () => {
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(() => {
      const containerLeft = container.getBoundingClientRect().left;
      let activeIndex = 0;
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const distance = Math.abs(card.getBoundingClientRect().left - containerLeft);
        if (distance < closestDistance) {
          closestDistance = distance;
          activeIndex = index;
        }
      });

      pagination.querySelectorAll(".tour-pagination-dot").forEach((dot, index) => {
        dot.classList.toggle("active", index === activeIndex);
      });
    });
  }, { passive: true });
}

async function loadToursFromSheet() {
  try {
    const sheetUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQdtSh_SFuCPFv3Yq3SuxoGzsFyNFv301WdLJjChgqXx1B7WKeNsYmX9RNClyRER-UaEPxoNDK5XHwA/pub?output=csv";
    const response = await fetch(sheetUrl);
    const csvText = await response.text();

    const tours = csvToArray(csvText);
    renderTours(currentTours(tours));
  } catch (error) {
    console.error("載入 Google Sheet 失敗：", error);

    renderTours([familyTrip]);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadToursFromSheet();
  fetch("https://docs.google.com/spreadsheets/d/150JFfQ7vFmPC_0nuTFgEXr120LtJlx-FenbGfmw8pXg/export?format=csv&gid=1270127").then(r => r.text()).then(csv => {
    const fields = Object.fromEntries(csvToArray(csv).map(row => [row.key, row.value]));
    if (!/^每人約 NT\$[\d,]+$/.test(fields.price_text)) return;
    familyTrip.price = fields.price_text;
    const meta = document.querySelector('a[href="2027深圳香港.html"].tour-link')?.closest(".tour-card")?.querySelector(".tour-meta");
    if (meta) meta.textContent = familyTrip.days + "｜" + familyTrip.price;
  }).catch(() => {});
});
