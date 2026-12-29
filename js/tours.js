document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("tour-list");
  if (!container) return;
  try {
    const response = await fetch("自由行回顧.html");
    if (!response.ok) throw new Error(response.status);
    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    for (const source of page.querySelectorAll("article.news-card[data-href]")) {
      const href = source.dataset.href;
      const title = source.querySelector("h3")?.textContent.trim();
      const image = source.querySelector("img");
      if (!title || !image || !/^[^/:?#]+\.html$/.test(href)) continue;
      if (/深圳|shenzhen/i.test(decodeURIComponent(href) + title)) continue;
      const card = document.createElement("div");
      card.className = "tour-card";
      card.innerHTML = '<img class="tour-card-image"><div class="tour-card-body"><h3></h3><p class="tour-meta"></p><p class="tour-description"></p><a class="tour-link">查看回顧</a></div>';
      card.querySelector("img").src = image.getAttribute("src");
      card.querySelector("img").alt = image.alt || title;
      card.querySelector("h3").textContent = title;
      card.querySelector(".tour-meta").textContent = source.querySelector(".date")?.textContent || "";
      card.querySelector(".tour-description").textContent = source.querySelector("p")?.textContent || "";
      card.querySelector("a").href = href;
      container.appendChild(card);
    }
    setupTourPagination(container);
  } catch (error) {
    console.error("載入自由行回顧失敗", error);
  }
  if (!container.childElementCount) container.innerHTML = '<a href="自由行回顧.html">前往自由行回顧</a>';
});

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

