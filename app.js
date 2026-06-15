const flowSteps = ["进样识别", "称量定容", "消解预拌", "自动过滤", "质检归档"];
const lanes = ["排队", "运行中", "质检", "已完成"];

const state = {
  paused: false,
  tick: 0,
  samples: 128,
  automationRate: 92.6,
  uptimeRate: 86.4,
  tasks: [
    { id: "B-0615-001", sample: "复合肥 A12", lane: "运行中", step: 2, progress: 62, owner: "机械臂 R1" },
    { id: "B-0615-002", sample: "水溶肥 C07", lane: "质检", step: 4, progress: 86, owner: "分光光度仪" },
    { id: "B-0615-003", sample: "尿素批次 U31", lane: "排队", step: 0, progress: 12, owner: "进样模块" },
    { id: "B-0615-004", sample: "有机肥 O18", lane: "已完成", step: 5, progress: 100, owner: "LIMS" },
    { id: "B-0615-005", sample: "磷钾肥 P22", lane: "运行中", step: 3, progress: 71, owner: "过滤模块" }
  ],
  devices: [
    { name: "机械臂", status: "online", station: "定位精度 ±0.02mm", load: 72, reading: "18 次/h" },
    { name: "定容天平", status: "online", station: "0.001g", load: 66, reading: "0.0008g" },
    { name: "过滤模块", status: "busy", station: "自动更换滤头", load: 91, reading: "37/48" },
    { name: "消解模块", status: "online", station: "加热预拌 0-120min", load: 58, reading: "84°C" },
    { name: "进样模块", status: "online", station: "一瓶一码", load: 47, reading: "26 队列" },
    { name: "内置检测仪器", status: "online", station: "分光光度仪", load: 63, reading: "3 项待测" }
  ],
  alerts: [
    { id: "A-901", level: "high", title: "过滤模块压差上升", message: "建议 12 分钟内切换滤头，避免样品交叉污染。", time: "15:08" },
    { id: "A-902", level: "medium", title: "批次 B-0615-003 等待超时", message: "进样队列拥塞，系统已建议优先级调整。", time: "15:11" },
    { id: "A-903", level: "medium", title: "定容天平环境波动", message: "振动值接近阈值，已降低机械臂动作速度。", time: "15:13" }
  ]
};

const $ = (selector) => document.querySelector(selector);

function statusText(status) {
  return {
    online: "在线",
    busy: "高负载",
    error: "异常"
  }[status] || status;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderMetrics() {
  $("#sampleCount").textContent = state.samples;
  $("#automationRate").textContent = `${state.automationRate.toFixed(1)}%`;
  $("#uptimeRate").textContent = `${state.uptimeRate.toFixed(1)}%`;
  $("#alertCount").textContent = state.alerts.length;
}

function renderFlow() {
  const activeStep = Math.max(...state.tasks.filter((task) => task.lane === "运行中").map((task) => task.step));
  $("#flowLine").innerHTML = flowSteps.map((step, index) => {
    const status = index < activeStep ? "已完成" : index === activeStep ? "执行中" : "待执行";
    const cls = index === activeStep ? "busy" : index < activeStep ? "online" : "";
    return `
      <div class="flow-step">
        <b>${index + 1}</b>
        <div>
          <strong>${step}</strong>
          <small>${index === 0 ? "扫码、去重、追溯建档" : "自动下发脚本、参数与质控规则"}</small>
        </div>
        <span class="status-pill ${cls}">${status}</span>
      </div>
    `;
  }).join("");
}

function renderSchedule() {
  $("#scheduleBoard").innerHTML = lanes.map((lane) => {
    const cards = state.tasks
      .filter((task) => task.lane === lane)
      .map((task) => `
        <article class="task-card">
          <strong>${task.id}</strong>
          <span>${task.sample}</span>
          <small>${flowSteps[Math.min(task.step, flowSteps.length - 1)]} · ${task.owner}</small>
          <div class="progress" aria-label="进度 ${task.progress}%"><span style="width:${task.progress}%"></span></div>
        </article>
      `).join("");

    return `<section class="lane"><h3>${lane}</h3>${cards || "<small>暂无任务</small>"}</section>`;
  }).join("");
}

function renderEquipment() {
  $("#equipmentGrid").innerHTML = state.devices.map((device) => `
    <article class="device-card">
      <div class="device-top">
        <div>
          <strong>${device.name}</strong>
          <small>${device.station}</small>
        </div>
        <span class="status-pill ${device.status}">${statusText(device.status)}</span>
      </div>
      <div class="device-reading">
        <div class="reading"><small>负载</small><strong>${device.load}%</strong></div>
        <div class="reading"><small>读数</small><strong>${device.reading}</strong></div>
      </div>
    </article>
  `).join("");
}

function renderTrace() {
  $("#traceList").innerHTML = state.tasks.map((task) => `
    <div class="trace-item">
      <strong>${task.id}</strong>
      <div>
        <span>${task.sample}</span>
        <small>当前节点：${flowSteps[Math.min(task.step, flowSteps.length - 1)]}</small>
      </div>
      <span class="status-pill ${task.lane === "已完成" ? "online" : "busy"}">${task.lane}</span>
    </div>
  `).join("");
}

function renderAlerts() {
  $("#alertList").innerHTML = state.alerts.length ? state.alerts.map((alert) => `
    <article class="alert-card">
      <span class="severity ${alert.level === "high" ? "high" : ""}"></span>
      <div>
        <strong>${alert.title}</strong>
        <p>${alert.message}</p>
        <small>${alert.id} · ${alert.time}</small>
      </div>
      <button class="ghost-btn" data-alert="${alert.id}">确认</button>
    </article>
  `).join("") : `<article class="alert-card"><span class="severity"></span><div><strong>暂无待处理异常</strong><p>所有设备与批次处于可控状态。</p></div></article>`;
}

function renderAll() {
  renderMetrics();
  renderFlow();
  renderSchedule();
  renderEquipment();
  renderTrace();
  renderAlerts();
  $("#engineState").textContent = state.paused ? "人工暂停" : "自动运行";
  $("#engineState").className = `status-pill ${state.paused ? "busy" : "online"}`;
  $("#pauseBtn").textContent = state.paused ? "▶" : "Ⅱ";
}

function advanceTasks() {
  if (state.paused) return;
  state.tick += 1;
  state.tasks.forEach((task) => {
    if (task.lane === "已完成") return;
    task.progress = Math.min(100, task.progress + 2 + (state.tick % 4));
    task.step = Math.min(flowSteps.length - 1, Math.floor(task.progress / 22));
    if (task.progress >= 100) task.lane = "已完成";
    else if (task.progress >= 78) task.lane = "质检";
    else if (task.progress >= 18) task.lane = "运行中";
  });

  state.devices = state.devices.map((device, index) => ({
    ...device,
    load: Math.max(34, Math.min(96, device.load + ((state.tick + index) % 3) - 1))
  }));

  state.uptimeRate = Math.min(98.8, state.uptimeRate + 0.05);
  renderAll();
}

function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".view").forEach((view) => view.classList.remove("active-view"));
      button.classList.add("active");
      document.getElementById(button.dataset.section).classList.add("active-view");
    });
  });

  $("#pauseBtn").addEventListener("click", () => {
    state.paused = !state.paused;
    renderAll();
    showToast(state.paused ? "流程引擎已暂停，设备保持安全状态。" : "流程引擎已恢复自动运行。");
  });

  $("#addBatchBtn").addEventListener("click", () => {
    const nextId = `B-0615-${String(state.tasks.length + 1).padStart(3, "0")}`;
    state.samples += 8;
    state.tasks.unshift({
      id: nextId,
      sample: "待测肥料新批次",
      lane: "排队",
      step: 0,
      progress: 4,
      owner: "进样模块"
    });
    renderAll();
    showToast(`${nextId} 已加入自动排程。`);
  });

  $("#clearAlertsBtn").addEventListener("click", () => {
    state.alerts = [];
    renderAll();
    showToast("所有异常已确认，系统继续监控。");
  });

  $("#alertList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-alert]");
    if (!button) return;
    state.alerts = state.alerts.filter((alert) => alert.id !== button.dataset.alert);
    renderAll();
    showToast("异常已确认并归档。");
  });
}

bindEvents();
renderAll();
window.setInterval(advanceTasks, 3000);
