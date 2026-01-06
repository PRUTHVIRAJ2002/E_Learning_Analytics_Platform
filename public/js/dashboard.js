// public/js/dashboard.js
// Renders charts + small animations on /analytics page
(function () {
  if (!window.__ANALYTICS_DATA__) return;

  const data = window.__ANALYTICS_DATA__;

  // ------- Helpers -------
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // ------- KPIs -------
  const totalStudents = data.length;
  const avgProgress =
    totalStudents === 0
      ? 0
      : Math.round(
          data.reduce((acc, s) => acc + (Number(s.progress) || 0), 0) / totalStudents
        );

  const riskCounts = { "On Track": 0, "At Risk": 0, "Critical": 0 };
  data.forEach((s) => {
    const r = s.risk || "On Track";
    if (riskCounts[r] === undefined) riskCounts[r] = 0;
    riskCounts[r]++;
  });

  // Count-up animation
  function animateCount(id, to, duration = 700) {
    const el = document.getElementById(id);
    if (!el) return;
    const from = 0;
    const start = performance.now();

    function tick(now) {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  animateCount("kpiStudents", totalStudents);
  animateCount("kpiAvgProgress", avgProgress);
  animateCount("kpiCritical", riskCounts["Critical"] || 0);

  // ------- Charts -------
  if (!window.Chart) return;

  // ✅ FORCE ALL CHART TEXT TO WHITE (canvas text)
  Chart.defaults.color = "#ffffff";
  Chart.defaults.borderColor = "rgba(255,255,255,0.10)";
  Chart.defaults.font.family =
    "'Josefin Sans', system-ui, -apple-system, Segoe UI, Roboto, sans-serif";

  // Common options for white text
  const axisCommon = {
    ticks: { color: "#ffffff" },
    grid: { color: "rgba(255,255,255,0.08)" },
  };

  const legendCommon = {
    labels: { color: "#ffffff" },
  };

  const tooltipCommon = {
    titleColor: "#ffffff",
    bodyColor: "#ffffff",
    backgroundColor: "rgba(10,15,31,0.85)",
    borderColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
  };

  // 1) Progress by Student (bar)
  const names = data.map((s) => s.name);
  const progress = data.map((s) => Number(s.progress) || 0);

  const ctxBar = document.getElementById("chartProgress");
  if (ctxBar) {
    const ctx = ctxBar.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, "rgba(124,92,252,0.95)");
    grad.addColorStop(1, "rgba(0,209,255,0.25)");

    new Chart(ctxBar, {
      type: "bar",
      data: {
        labels: names,
        datasets: [
          {
            label: "Progress (%)",
            data: progress,
            backgroundColor: grad,
            borderRadius: 10,
            maxBarThickness: 38,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, ...legendCommon }, // ✅ show label "Progress (%)" in white
          tooltip: {
            ...tooltipCommon,
            callbacks: { label: (c) => ` ${c.parsed.y}%` },
          },
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              color: "#ffffff",
              callback: (v) => `${v}%`,
            },
            grid: { color: "rgba(255,255,255,0.08)" },
          },
          x: {
            grid: { display: false },
            ticks: { color: "#ffffff", maxRotation: 0, autoSkip: true },
          },
        },
      },
    });
  }

  // 2) Risk status donut
  const ctxDonut = document.getElementById("chartRisk");
  if (ctxDonut) {
    new Chart(ctxDonut, {
      type: "doughnut",
      data: {
        labels: ["On Track", "At Risk", "Critical"],
        datasets: [
          {
            data: [
              riskCounts["On Track"] || 0,
              riskCounts["At Risk"] || 0,
              riskCounts["Critical"] || 0,
            ],
            backgroundColor: [
              "rgba(46,229,157,0.85)",
              "rgba(255,176,32,0.85)",
              "rgba(255,77,109,0.85)",
            ],
            borderColor: "rgba(255,255,255,0.12)",
            borderWidth: 1,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "70%",
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: "#ffffff", // ✅ "On Track / At Risk / Critical"
              boxWidth: 14,
            },
          },
          tooltip: tooltipCommon,
        },
      },
    });
  }

  // 3) Weekly activity (aggregate line)
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weekly = new Array(7).fill(0);

  data.forEach((s) => {
    const arr = Array.isArray(s.dailyActivity) ? s.dailyActivity : [0,0,0,0,0,0,0];
    for (let i = 0; i < 7; i++) weekly[i] += Number(arr[i] || 0);
  });

  const ctxLine = document.getElementById("chartWeekly");
  if (ctxLine) {
    const ctx = ctxLine.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, "rgba(0,209,255,0.55)");
    grad.addColorStop(1, "rgba(0,209,255,0.02)");

    new Chart(ctxLine, {
      type: "line",
      data: {
        labels: days,
        datasets: [
          {
            label: "Total Activity",
            data: weekly,
            fill: true,
            backgroundColor: grad,
            borderColor: "rgba(0,209,255,0.95)",
            tension: 0.38,
            pointRadius: 3,
            pointHoverRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, ...legendCommon }, // ✅ show "Total Activity" in white
          tooltip: tooltipCommon,
        },
        scales: {
          y: axisCommon,  // ✅ numbers white
          x: { ...axisCommon, grid: { display: false } }, // ✅ days white
        },
      },
    });
  }

  // Optional: make table rows pop in
  const rows = document.querySelectorAll("tbody tr");
  rows.forEach((tr, i) => {
    tr.style.opacity = 0;
    tr.style.transform = "translateY(6px)";
    tr.style.transition = "opacity .35s ease, transform .35s ease";
    setTimeout(() => {
      tr.style.opacity = 1;
      tr.style.transform = "translateY(0)";
    }, 70 + i * 25);
  });
})();
