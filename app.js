const $ = (selector) => document.querySelector(selector);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const dates = $("#dates");
const year = $("#year");
let paper = "#c8ff43";
let isExample = true;

function loadSample() {
  const days = [];
  for (let i = 0; i < 365; i++) {
    const activity = 1.6 + 1.2 * Math.sin(i / 15) + Math.cos(i / 7);
    const count = Math.round(activity * (1 + Math.cos(i * 4)));
    for (let j = 0; j < count; j++)
      days.push(new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10));
  }
  dates.value = days.join("\n");
  isExample = true;
  parseDates();
}

// Group once per paste so editing the title or ink never reparses the input.
let byYear = new Map();
let ignored = 0;
function parseDates() {
  byYear = new Map();
  ignored = 0;
  for (const line of dates.value.split(/\s+/)) {
    if (!line) continue;
    const time = Date.parse(line);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(line) ||
      !Number.isFinite(time) ||
      new Date(time).toISOString().slice(0, 10) !== line
    ) {
      ignored++;
      continue;
    }
    const key = line.slice(0, 4);
    if (!byYear.has(key)) byYear.set(key, []);
    byYear.get(key).push(line);
  }
  year.replaceChildren();
  for (const key of [...byYear.keys()].sort().reverse()) year.add(new Option(key));
  year.disabled = !year.length;
  draw();
}

function label(text, x, y, size, weight = 500, font = "Arial", width = 1080) {
  ctx.font = weight + " " + size + "px " + font;
  ctx.fillText(text, x, y, width);
}
function draw() {
  const lines = byYear.get(year.value) || [];
  const months = Array(12).fill(0);
  for (const line of lines) months[Number(line.slice(5, 7)) - 1]++;
  const peak = Math.max(1, ...months);
  const monthNames = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ");
  const busiest = monthNames[months.indexOf(peak)] || "—";
  const total = lines.length.toLocaleString("en-US");
  const active = new Set(lines).size;
  $("small").textContent =
    (isExample ? "Sample · " : "") +
    total +
    " commits" +
    (ignored ? " · " + ignored + " ignored" : "");
  $("#save").disabled = !lines.length;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1200, 1500);
  ctx.fillStyle = "#171816";
  ctx.strokeStyle = ctx.fillStyle;
  ctx.fillRect(60, 120, 1080, 5);
  label($("#name").value.trim() || "Anonymous", 60, 90, 45, 700, "Arial", 770);
  label("JAN — DEC", 910, 90, 42, 500, "monospace");
  label("YEAR IN CODE", 52, 294, 160, 900);
  label(year.value || "----", 43, 555, 324, 900);
  // Twelve offset line fans form a ridgeline. Higher activity creates taller peaks.
  for (let row = 0; row < 50; row++) {
    ctx.beginPath();
    ctx.lineWidth = 5;
    for (let i = 0; i <= 1080; i += 3) {
      const x = i / 90;
      let height = 0;
      for (let month = 0; month < 12; month++) {
        const distance = x - month - 0.5 - 0.28 * Math.sin(month + row * 0.09);
        height += (months[month] / peak) * Math.exp(-distance * distance * 3.8);
      }
      const y = 917 + row * 6.6 - height * (310 - row * 5.5) * Math.sin((Math.PI * i) / 1080);
      ctx.lineTo(60 + i, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) label(monthNames[i], 80 + 90 * i, 1290, 26, 600, "monospace");
  ctx.fillRect(60, 1320, 1080, 5);
  for (const [index, [title, value]] of [
    ["COMMITS", total],
    ["ACTIVE DAYS", active],
    ["PEAK MONTH", busiest],
  ].entries()) {
    label(title, 60 + index * 370, 1380, 31, 600, "monospace");
    label(value, 56 + index * 370, 1460, 78, 800, "Arial", 335);
  }
  canvas.setAttribute(
    "aria-label",
    year.value + " • " + total + " commits across " + active + " days. Peak month " + busiest,
  );
}
for (const button of document.querySelectorAll("[data-color]")) {
  button.onclick = () => {
    $("[aria-pressed=true]").setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    paper = button.dataset.color;
    draw();
  };
}
dates.onfocus = () => {
  if (isExample) dates.select();
};
dates.oninput = () => {
  isExample = false;
  parseDates();
};
year.onchange = draw;
$("#name").oninput = draw;
$("#sample").onclick = loadSample;
$("#save").onclick = () => {
  const link = document.createElement("a");
  link.download = "year-in-code-" + year.value + ".png";
  link.href = canvas.toDataURL();
  link.click();
};
loadSample();
