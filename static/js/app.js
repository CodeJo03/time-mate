/* ===== 전역 상태 ===== */
let currentUser = null;
let currentView = "dashboard";
let selectedRating = 0;
let scheduleData = [];

/* ===== 토큰 키 ===== */
const TOKEN_KEY = "tm_token";

/* ===== 초기 진입 처리 ===== */
document.addEventListener("DOMContentLoaded", () => {
  setupRatingStars();
  addInteractiveFeatures();
  updateAuthButton();

  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  if (!hasToken) {
    openLoginModal();
    return;
  }
  applyHashRoute();
});

window.addEventListener("hashchange", () => {
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  if (!hasToken) {
    openLoginModal();
    return;
  }
  applyHashRoute();
});

function applyHashRoute() {
  const raw = (location.hash || "").replace("#", "").trim();
  const allowed = new Set(["dashboard", "individual", "group", "review"]);
  const view = allowed.has(raw) ? raw : "dashboard";
  showView(view);
}

/* ===== 모달 제어 공통 ===== */
function hideAllAuthModals() {
  document.getElementById("login-modal")?.classList.add("hidden");
  document.getElementById("signup-modal")?.classList.add("hidden");
  document.getElementById("find-id-modal")?.classList.add("hidden");
  document.getElementById("find-pw-modal")?.classList.add("hidden");
}
function openLoginModal() {
  hideAllAuthModals();
  document.getElementById("login-modal")?.classList.remove("hidden");
}
function closeLoginModal() {
  document.getElementById("login-modal")?.classList.add("hidden");
}
function openSignupModal() {
  hideAllAuthModals();
  document.getElementById("signup-modal")?.classList.remove("hidden");
}
function closeSignupModal() {
  document.getElementById("signup-modal")?.classList.add("hidden");
}
function openFindIdModal() {
  hideAllAuthModals();
  document.getElementById("find-id-modal")?.classList.remove("hidden");
}
function closeFindIdModal() {
  document.getElementById("find-id-modal")?.classList.add("hidden");
}
function openFindPwModal() {
  hideAllAuthModals();
  document.getElementById("find-pw-modal")?.classList.remove("hidden");
}
function closeFindPwModal() {
  document.getElementById("find-pw-modal")?.classList.add("hidden");
}
function switchToSignupModal(e) { e?.preventDefault?.(); openSignupModal(); }
function switchToLoginModal(e) { e?.preventDefault?.(); openLoginModal(); }
function switchToFindIdModal(e) { e?.preventDefault?.(); openFindIdModal(); }
function switchToFindPwModal(e) { e?.preventDefault?.(); openFindPwModal(); }

/* ===== 인증 처리 ===== */
async function handleLogin(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const email = formData.get("email") || event.target.querySelector('input[type="email"]').value;
  const password = formData.get("password") || event.target.querySelector('input[type="password"]').value;

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();

    if (response.ok) {
      localStorage.setItem(TOKEN_KEY, "logged_in");
      currentUser = data.user;
      closeLoginModal();
      updateAuthButton();
      if (location.hash) applyHashRoute();
      else showView("dashboard");
    } else {
      alert(data.message || "로그인에 실패했습니다.");
    }
  } catch (error) {
    console.error("Login error:", error);
    alert("로그인 중 오류가 발생했습니다.");
  }
}

async function handleSignup(event) {
  event.preventDefault();
  const inputs = event.target.querySelectorAll("input");
  const userData = {
    email: inputs[0].value,
    user_id: inputs[1].value,
    password: inputs[2].value,
    name: inputs[3].value,
    school: inputs[4].value,
    origin_answer: inputs[5].value,
  };
  try {
    const response = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });
    const data = await response.json();
    if (response.ok) {
      alert("회원가입이 완료되었습니다. 로그인해주세요.");
      openLoginModal();
    } else {
      alert(data.message || "회원가입에 실패했습니다.");
    }
  } catch (error) {
    console.error("Signup error:", error);
    alert("회원가입 중 오류가 발생했습니다.");
  }
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  currentUser = null;
  updateAuthButton();
  openLoginModal();
}

function updateAuthButton() {
  const authBtn = document.getElementById("auth-btn");
  if (!authBtn) return;
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  authBtn.textContent = hasToken ? "로그아웃" : "로그인";
}

function toggleAuth() {
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  // 토큰 없으면 로그인버튼 있으면 로그아웃 버튼
  if (hasToken) {
    logout();
    updateAuthButton();
  } else {
    openLoginModal();
  }
}

/* ===== 홈 이동 ===== */
function goHome() {
  document.getElementById("main-dashboard")?.classList.remove("hidden");
  hideAllAuthModals();
  location.hash = "#dashboard";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ===== 뷰 전환 ===== */
function showDashboard() {
  document.getElementById("login-modal")?.classList.add("hidden");
  document.getElementById("signup-modal")?.classList.add("hidden");
  document.getElementById("dashboard-view")?.classList.remove("hidden");
  showView("dashboard");
}

async function showView(viewName) {
  // 모든 뷰 숨김
  document.querySelectorAll(".view").forEach((view) => view.classList.add("hidden"));

  // 대상 뷰 표시
  const target = document.getElementById(`${viewName}-view`);
  if (target) target.classList.remove("hidden");

  // 네비 상태
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    if (btn.dataset.view === viewName) btn.classList.add("active");
    else btn.classList.remove("active");
  });
    // 1) 뷰별 데이터 렌더 먼저
  if (viewName === "dashboard") {
    if (!window._calendarInited) {
      try { window._calendar = new TimeMateCalendar(); window._calendarInited = true; } catch(e) { console.error(e); }
    }
    try { await renderSchedule(); } catch(e) { console.warn("renderSchedule failed", e); }
    if (typeof renderTodayClasses === "function") { try { renderTodayClasses(); } catch(e) { console.warn("renderTodayClasses failed", e); } }
    try { await renderReviews(); } catch(e) { console.warn("renderReviews failed", e); }

  } else if (viewName === "individual") {
    try { await renderIndividualSchedule(); } catch(e) { console.warn("renderIndividualSchedule failed", e); }
    if (typeof renderMyScheduleList === "function") { try { await renderMyScheduleList(); } catch(e) { console.warn("renderMyScheduleList failed", e); } }

  } else if (viewName === "group") {
    try { await renderGroupSchedule(); } catch(e) { console.warn("renderGroupSchedule failed", e); }

  } else if (viewName === "review") {
    try { await renderReviews(); } catch(e) { console.warn("renderReviews failed", e); }
    if (typeof populateCourseSelect === "function") { try { populateCourseSelect(); } catch(e) { console.warn("populateCourseSelect failed", e); } }
    setupRatingStars();
  }

  // 2) 데이터 렌더가 끝난 뒤, 표시된 프레임에서 reflow
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (window._calendar) window._calendar.reflow();
      setTimeout(() => { if (window._calendar) window._calendar.reflow(); }, 0);
      setTimeout(() => { if (window._calendar) window._calendar.reflow(); }, 50);
    });
  });
}

/* ===== 캘린더 ===== */
class TimeMateCalendar {
  constructor() {
    this.currentDate = new Date();
    this.today = new Date();
    this.events = { "2025-09-01": "Labor Day" };
    this.init();
  }
  init() {
    this.renderCalendar();
    this.bindEvents();
    this.updateDDay();

      // [추가] 화면에 실제 보일 때 reflow
    const container = document.getElementById("calendarDays")?.parentElement;
    if (container && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            this.reflow();
          }
        });
      }, { threshold: 0.1 });
      io.observe(container);
    }
  }
  bindEvents() {
    const prevM = document.getElementById("prevMonth");
    const nextM = document.getElementById("nextMonth");
    const todayBtn = document.querySelector(".today-btn");
    const prevD = document.getElementById("prevDay");
    const nextD = document.getElementById("nextDay");

    if (prevM) prevM.addEventListener("click", () => { this.currentDate.setMonth(this.currentDate.getMonth() - 1); this.renderCalendar(); });
    if (nextM) nextM.addEventListener("click", () => { this.currentDate.setMonth(this.currentDate.getMonth() + 1); this.renderCalendar(); });
    if (todayBtn) todayBtn.addEventListener("click", () => { this.currentDate = new Date(); this.renderCalendar(); });
    if (prevD) prevD.addEventListener("click", () => { this.changeMenuDate(-1); });
    if (nextD) nextD.addEventListener("click", () => { this.changeMenuDate(1); });
  }
  renderCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const titleEl = document.querySelector(".calendar-title");
    const calendarDays = document.getElementById("calendarDays");
    if (!titleEl || !calendarDays) return;

    const monthNames = [ "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December" ];
    titleEl.textContent = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const prevMonth = new Date(year, month, 0);
    const daysInPrevMonth = prevMonth.getDate();

    calendarDays.innerHTML = "";

    // 전달
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const dayElement = this.createDayElement(day, "other-month");
      calendarDays.appendChild(dayElement);
    }
    // 이번달
    for (let day = 1; day <= daysInMonth; day++) {
      const dayElement = this.createDayElement(day);
      if (year === this.today.getFullYear() && month === this.today.getMonth() && day === this.today.getDate()) {
        dayElement.classList.add("today");
      }
      const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (this.events[dateString]) dayElement.classList.add("has-event");
      calendarDays.appendChild(dayElement);
    }
    // 다음달
    const totalCells = calendarDays.children.length;
    const remainingCells = 42 - totalCells;
    for (let day = 1; day <= remainingCells; day++) {
      const dayElement = this.createDayElement(day, "other-month");
      calendarDays.appendChild(dayElement);
    }
  }
  createDayElement(day, className = "") {
    const dayElement = document.createElement("div");
    dayElement.className = `calendar-day ${className}`;
    dayElement.textContent = day;
    dayElement.addEventListener("click", () => {
      document.querySelectorAll(".calendar-day.selected").forEach((el) => el.classList.remove("selected"));
      if (!className.includes("other-month")) dayElement.classList.add("selected");
    });
    return dayElement;
  }
  updateDDay() {
    const targetDateString = new Date(2025, 11, 13);
    const today = new Date(); // 오늘 날짜
    today.setHours(0, 0, 0, 0); // 시,분,초 제거해서 자정 기준으로 맞추기

    const targetDate = new Date(targetDateString);
    targetDate.setHours(0, 0, 0, 0);

    const diffTime = targetDate - today; // 밀리초 단위 차이
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return `D-${diffDays}`;
    } else if (diffDays === 0) {
      return "D-Day!";
    } else {
      return `D+${Math.abs(diffDays)}`;
    }
  }

  changeMenuDate(direction) {
    const menuDateElement = document.querySelector(".menu-date-sub");
    if (!menuDateElement) return;
    const currentDateText = menuDateElement.textContent;
    const [year, month, day] = currentDateText.split(".").map((num) => parseInt(num));
    const menuDate = new Date(year, month - 1, day);
    menuDate.setDate(menuDate.getDate() + direction);
    const newDateString = `${menuDate.getFullYear()}.${String(menuDate.getMonth() + 1).padStart(2, "0")}.${String(menuDate.getDate()).padStart(2, "0")}`;
    menuDateElement.textContent = newDateString;
    this.updateMenuItems(menuDate);
  }
  updateMenuItems(date) {
    const menus = [
      ["현미밥", "닭강정", "마카로니 샐러드", "순두부찌개", "배추김치", "제철 컵과일"],
      ["백미밥", "돈까스", "양배추샐러드", "된장찌개", "깍두기", "요구르트"],
      ["잡곡밥", "불고기", "시금치나물", "미역국", "김치", "과일"],
      ["현미밥", "생선구이", "콩나물무침", "계란국", "열무김치", "우유"],
      ["백미밥", "치킨카레", "피클", "콘스프", "배추김치", "푸딩"],
    ];
    const dayOfWeek = date.getDay();
    const todayMenu = menus[dayOfWeek % menus.length];
    const menuItems = document.querySelectorAll(".menu-item");
    todayMenu.forEach((item, index) => {
      if (menuItems[index]) menuItems[index].textContent = item;
    });
  }
  reflow() {
    this.renderCalendar();
  }
}

function addInteractiveFeatures() {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".nav-item").forEach((nav) => nav.classList.remove("active"));
      item.classList.add("active");
    });
  });

  const motivationalMessages = [
    "오늘 걷지 않으면 내일 뛰어야 한다",
    "성공은 준비된 자에게 온다",
    "꿈을 이루는 것은 불가능이 아니다",
    "노력은 배신하지 않는다",
    "오늘의 나는 어제의 나보다 발전했다",
  ];
  let messageIndex = 0;
  setInterval(() => {
    messageIndex = (messageIndex + 1) % motivationalMessages.length;
    const el = document.querySelector(".motivation-card p");
    if (el) el.textContent = motivationalMessages[messageIndex];
  }, 10000);
}

// 대시보드 관련 함수들
function showDashboard() {
  document.getElementById("login-modal")?.classList.add("hidden")
  document.getElementById("signup-modal")?.classList.add("hidden")
  document.getElementById("dashboard-view")?.classList.remove("hidden")

  // 기본 뷰 표시
  showView("dashboard")

  // 시간표 렌더링
  renderSchedule()
  renderTodayClasses()
  renderReviews()
}

function showView(viewName) {
  // 모든 뷰 숨기기
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.add("hidden")
  })

  // 네비게이션 버튼 상태 업데이트
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    if (btn.dataset.view === viewName) {
      btn.classList.add("active")
    } else {
      btn.classList.remove("active")
    }
  })

  // 선택된 뷰 표시
  document.getElementById(`${viewName}-view`).classList.remove("hidden")

  currentView = viewName

  // 뷰별 데이터 로드
  switch (viewName) {
    case "individual":
      renderIndividualSchedule()
      break
    case "group":
      renderRanking()
      renderTodo()
      renderGroupSchedule()
      break
    case "review":
      renderReviews()
      populateCourseSelect(); // 추가: 강의평가 뷰일 때 과목 목록 채우기
      setupRatingStars(); // 별점 설정
      break
  }

  if (viewName === "individual") {
    renderMyScheduleList();
  }
}

// 시간표 렌더링
async function renderSchedule() {
  const grid = document.getElementById("schedule-grid")
  grid.innerHTML = ""

  // 데이터가 없으면 서버에서 받아오기
  if (scheduleData.length === 0) {
    try {
      const response = await fetch("/api/schedules")
      scheduleData = await response.json()
    } catch (error) {
      grid.innerHTML = "<p>시간표 데이터를 불러올 수 없습니다.</p>"
      return
    }
  }

  // 헤더 생성
  const days = ["", "월", "화", "수", "목", "금"]
  days.forEach((day) => {
    const dayHeader = document.createElement("div");
    dayHeader.className = "day-header";
    dayHeader.textContent = day;
    grid.appendChild(dayHeader);
  });

  for (let hour = 9; hour <= 20; hour++) {
    const timeSlot = document.createElement("div");
    timeSlot.className = "time-slot";
    timeSlot.textContent = `${hour}:00`;
    grid.appendChild(timeSlot);

    for (let day = 1; day <= 5; day++) {
      const slot = document.createElement("div");
      slot.className = "schedule-slot";
      slot.dataset.day = day;
      slot.dataset.hour = hour;

      const classItem = Array.isArray(data) && data.find(
        (item) => item.day === day && item.startTime <= hour && hour < item.startTime + item.duration
      );

      if (classItem) {
        slot.className = `class-block ${classItem.type || ""}`;
        slot.textContent = classItem.name || "";
        if (typeof showClassDetails === "function") {
          slot.onclick = () => showClassDetails(classItem);
        }
      }
      grid.appendChild(slot);
    }
  }
}

async function renderIndividualSchedule() {
  const grid = document.getElementById("individual-schedule");
  grid.innerHTML = "";

  // 내 과목만 받아오기
  if (!currentUser || !currentUser.id) {
    grid.innerHTML = "<p>로그인 정보가 없습니다.</p>";
    return;
  }

  try {
    const response = await fetch(`/api/my-schedule?user_id=${currentUser.id}`);
    const mySchedule = await response.json();

    // 개인 시간표만 렌더링
    renderScheduleInGridWithData(grid, mySchedule);
  } catch (error) {
    grid.innerHTML = "<p>개인 시간표 데이터를 불러올 수 없습니다.</p>";
  }
}

// 공통 렌더링 함수(데이터를 인자로 받음)
function renderScheduleInGridWithData(grid, data) {
  grid.innerHTML = "";

  const days = ["", "월", "화", "수", "목", "금"];
  days.forEach((day) => {
    const dayHeader = document.createElement("div");
    dayHeader.className = "day-header";
    dayHeader.textContent = day;
    grid.appendChild(dayHeader);
  });

  for (let hour = 9; hour <= 20; hour++) {
    const timeSlot = document.createElement("div");
    timeSlot.className = "time-slot";
    timeSlot.textContent = `${hour}:00`;
    grid.appendChild(timeSlot);

    for (let day = 1; day <= 5; day++) {
      const slot = document.createElement("div");
      slot.className = "schedule-slot";

      const classItem = Array.isArray(data) && data.find(
        (item) => item.day === day && item.startTime <= hour && hour < item.startTime + item.duration
      );

      if (classItem) {
        slot.className = `class-block ${classItem.type || ""}`;
        slot.textContent = classItem.name || "";
        if (typeof showClassDetails === "function") {
          slot.onclick = () => showClassDetails(classItem);
        }
      }
      grid.appendChild(slot);
    }
  }
}

async function renderGroupSchedule() {
  const grid = document.getElementById("group-schedule");
  grid.innerHTML = "";

  // 그룹 정보 받아오기 (여기서는 첫 번째 그룹 예시)
  // 실제로는 그룹 선택 기능이 있으면 해당 그룹의 정보를 받아와야 함
  let group;
  try {
    const response = await fetch(`/api/groups?user_id=${currentUser.id}`); // 그룹 목록 API 필요
    const groups = await response.json();
    group = groups[0]; // 첫 번째 그룹 사용 (실제 구현에서는 선택된 그룹)
  } catch (error) {
    grid.innerHTML = "<p>그룹 정보를 불러올 수 없습니다.</p>";
    return;
  }
  if (!group || !group.members) {
    grid.innerHTML = "<p>그룹원이 없습니다.</p>";
    return;
  }

  // 모든 그룹원의 시간표 데이터 가져오기
  let allSchedules = [];
  for (const member of group.members) {
    for (const cid of member.class_ids) {
      try {
        const res = await fetch(`/api/schedules`);
        const schedules = await res.json();
        const subject = schedules.find(s => s.id === cid);
        if (subject) allSchedules.push({ ...subject, member: member.user_id });
      } catch (e) {}
    }
  }

  // 시간표 그리드 생성
  const days = ["", "월", "화", "수", "목", "금"];
  days.forEach((day) => {
    const dayHeader = document.createElement("div");
    dayHeader.className = "day-header";
    dayHeader.textContent = day;
    grid.appendChild(dayHeader);
  });

  for (let hour = 9; hour <= 20; hour++) {
    const timeSlot = document.createElement("div");
    timeSlot.className = "time-slot";
    timeSlot.textContent = `${hour}:00`;
    grid.appendChild(timeSlot);

    for (let day = 1; day <= 5; day++) {
      const slot = document.createElement("div");
      slot.className = "schedule-slot";

      // 해당 시간에 그룹원 중 한 명이라도 수업이 있으면 비워둠
      const busy = allSchedules.some(
        (item) => item.day === day && item.startTime <= hour && hour < item.startTime + item.duration
      );

      if (!busy) {
        slot.className = "group-free-block";
        slot.textContent = "모두 가능";
      }

      grid.appendChild(slot);
    }
  }
}
async function renderRanking() {
  const ranking = document.getElementById("group-ranking")
  const res = await fetch("/api/ranking")
  const data = await res.json()

  ranking.innerHTML = `<h3>현재 랭킹</h3>`
  data.forEach((item, i) => {
    ranking.innerHTML += `
      <div class="rank-item">
        <span>${i+1}. ${item.name}</span>
        <span>(${item.score}%)</span>
      </div>
    `
  })
}
async function addGroup() {
  const name = document.getElementById("group-name").value
  const studentIds = document.getElementById("student-id").value
    .split(",")
    .map(id => id.trim())

  if (!name || studentIds.length === 0) {
    alert("그룹 이름과 학생 ID를 입력하세요.")
    return
  }

  try {
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, member_ids: studentIds })
    })

    const data = await res.json()

    if (res.ok) {
      alert(data.message)
      loadGroups()
    } else {
      alert(data.message || "그룹 추가 실패")
    }
  } catch (err) {
    console.error("에러 발생:", err)
    alert("서버와 통신 중 문제가 발생했습니다.")
  }
}

async function renderGroupList() {
  const groupListEl = document.getElementById("group-list");
  if (!groupListEl || !currentUser?.id) return;
  groupListEl.innerHTML = "로딩 중...";

  try {
    const response = await fetch(`/api/groups?user_id=${currentUser.id}`);
    const groups = await response.json();

    if (!Array.isArray(groups) || groups.length === 0) {
      groupListEl.innerHTML = "<div>속한 그룹이 없습니다.</div>";
      return;
    }

    groupListEl.innerHTML = groups.map((group, idx) => `
      <div class="group-item">
        <span>${group.name}</span>
        <button onclick="showGroupSchedule('${group.id}')">그룹 시간표 보기</button>
      </div>
    `).join("");
  } catch (e) {
    groupListEl.innerHTML = "<div>그룹 목록을 불러올 수 없습니다.</div>";
  }
}

// 그룹 뷰 진입 시 그룹 목록 렌더링
async function showView(viewName) {
  // 모든 뷰 숨기기
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.add("hidden")
  })

  // 네비게이션 버튼 상태 업데이트
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    if (btn.dataset.view === viewName) {
      btn.classList.add("active")
    } else {
      btn.classList.remove("active")
    }
  })

  // 선택된 뷰 표시
  document.getElementById(`${viewName}-view`).classList.remove("hidden")

  currentView = viewName

  // 뷰별 데이터 로드
  switch (viewName) {
    case "individual":
      renderIndividualSchedule()
      break
    case "group":
      await renderGroupList();
      // 그룹 시간표는 토글 버튼 클릭 시만 렌더링
      break
    case "review":
      renderReviews()
      populateCourseSelect(); // 추가: 강의평가 뷰일 때 과목 목록 채우기
      setupRatingStars(); // 별점 설정
      break
  }

  if (viewName === "individual") {
    renderMyScheduleList();
  }
}

function renderGroup(group) {
  const groupList = document.getElementById("group-list")
  const div = document.createElement("div")
  div.classList.add("group-item")

  div.innerHTML = `
    <strong>${group.name}</strong>
    <button onclick="renderGroupSchedule()">시간표 보기</button>
  `
  groupList.appendChild(div)
}
function renderGroup(group) {
  const groupList = document.getElementById("group-list")
  const div = document.createElement("div")
  div.classList.add("group-item")

  div.innerHTML = `
    <strong>${group.name}</strong>
    <button onclick="toggleGroup('${group.id || group.name}')">시간표 보기</button>
  `
  groupList.appendChild(div)
}
async function renderTodo() {
  const todo = document.getElementById("group-todo")
  const res = await fetch("/api/todo")
  const data = await res.json()

  todo.innerHTML = `
    <div class="todo-item">
      <h3>TODO</h3>
      <ul>
        ${data.map(t => `<li>${t}</li>`).join("")}
      </ul>
    </div>
  `
}
function renderScheduleInGrid(grid) {
  grid.innerHTML = ""

  const days = ["", "월", "화", "수", "목", "금"]
  days.forEach((day) => {
    const dayHeader = document.createElement("div")
    dayHeader.className = "day-header"
    dayHeader.textContent = day
    grid.appendChild(dayHeader)
  })

  for (let hour = 9; hour <= 20; hour++) {
    const timeSlot = document.createElement("div")
    timeSlot.className = "time-slot"
    timeSlot.textContent = `${hour}:00`
    grid.appendChild(timeSlot)

    for (let day = 1; day <= 5; day++) {
      const slot = document.createElement("div")
      slot.className = "schedule-slot"

      const classItem = scheduleData.find(
        (item) => item.day === day && item.startTime <= hour && hour < item.startTime + item.duration,
      )

      if (classItem) {
        slot.className = `class-block ${classItem.type}`
        slot.textContent = classItem.name
        slot.onclick = () => showClassDetails(classItem)
      }

      grid.appendChild(slot)
    }
  }
}

function renderTodayClasses() {
  const container = document.getElementById("today-classes")
  const today = new Date().getDay() // 0: 일요일, 1: 월요일, ...

  const todayClasses = sampleSchedule.filter((item) => item.day === today)

  if (todayClasses.length === 0) {
    container.innerHTML = "<p>오늘은 수업이 없습니다.</p>"
    return
  }

  container.innerHTML = todayClasses
    .map(
      (classItem) => `
        <div class="class-item">
          <strong>${classItem.name}</strong><br>
          ${classItem.startTime}:00 - ${classItem.startTime + classItem.duration}:00<br>
          ${classItem.room} (${classItem.professor})
        </div>
      `,
    )
    .join("")
}
function showClassDetails(classItem) {
  const detailsContainer = document.getElementById("course-details")
  if (detailsContainer) {
    detailsContainer.innerHTML = `
      <h5>${classItem.name}</h5>
      <p><strong>교수:</strong> ${classItem.professor}</p>
      <p><strong>강의실:</strong> ${classItem.room}</p>
      <p><strong>시간:</strong> ${classItem.startTime}:00 - ${classItem.startTime + classItem.duration}:00</p>
      <button onclick="editClass(${classItem.id})">수정</button>
      <button onclick="deleteClass(${classItem.id})">삭제</button>
    `
  }
}

// 강의평가 관련 함수들
async function renderReviews() {
  const container = document.getElementById("reviews-container");
  if (!container) return;
  try {
    const response = await fetch("/api/reviews");
    const reviewList = await response.json();
    if (!Array.isArray(reviewList) || reviewList.length === 0) {
      container.innerHTML = "등록된 강의평가가 없습니다.";
      return;
    }
    container.innerHTML = reviewList.map((review) => `
      <div class="review-item">
        <div class="review-course">${review.course}</div>
        <div class="review-rating">⭐ ${review.rating}</div>
        <div class="review-comments">
          ${(review.comments || []).map(c => `
            <div class="comment">
              <div class="comment-content">${c.content || ""}</div>
              <div class="comment-meta">작성자: ${c.author || ""} · ${c.createdAt ? c.createdAt.split("T")[0] : ""}</div>
            </div>
          `).join("")}
        </div>
        <div class="review-created">${review.createdAt ? review.createdAt.split("T")[0] : ""}</div>
      </div>
    `).join("");
  } catch (error) {
    console.error("리뷰 불러오기 오류:", error);
    container.innerHTML = "강의평가 데이터를 불러올 수 없습니다.";
  }
}

/* ===== 별점 ===== */
function setupRatingStars() {
  const stars = document.querySelectorAll(".star");
  stars.forEach((star, index) => {
    star.addEventListener("click", () => { selectedRating = index + 1; updateStarDisplay(); });
    star.addEventListener("mouseover", () => { highlightStars(index + 1); });
  });
  document.getElementById("rating-stars")?.addEventListener("mouseleave", () => { updateStarDisplay(); });
}
function highlightStars(rating) {
  const stars = document.querySelectorAll(".star");
  stars.forEach((star, index) => {
    if (index < rating) star.classList.add("active"); else star.classList.remove("active");
  });
}
function updateStarDisplay() { highlightStars(selectedRating); }

async function submitReview(event) {
  event.preventDefault();
  if (selectedRating === 0) { alert("평점을 선택해주세요."); return; }
  const formData = new FormData(event.target);
  const course = formData.get("course") || event.target.querySelector("select").value;
  const content = formData.get("content") || event.target.querySelector("textarea").value;

  const reviewData = { course, rating: selectedRating, content };
  try {
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewData),
    });
    const data = await response.json();
    if (response.ok) {
      alert("강의평가가 제출되었습니다.");
      event.target.reset();
      selectedRating = 0;
      updateStarDisplay();
      renderReviews();
    } else {
      alert(data.message || "강의평가 제출에 실패했습니다.");
    }
  } catch (error) {
    console.error("Review submission error:", error);
    alert("강의평가 제출 중 오류가 발생했습니다.");
  }
}

/* ===== 개인 스케줄 리스트(옵션) ===== */
async function fetchMySchedule() {
  if (!currentUser) return;
  const response = await fetch(`/api/my-schedule?user_id=${currentUser.id}`);
  const data = await response.json();
  const scheduleList = document.getElementById("my-schedule-list");
  if (!scheduleList) return;
  scheduleList.innerHTML = "";
  (data.subjects || []).forEach(name => {
    const li = document.createElement("li");
    li.textContent = name;
    scheduleList.appendChild(li);
  });
}
async function renderMyScheduleList() {
  if (!currentUser) return;
  try {
    const response = await fetch(`/api/my-schedule?user_id=${currentUser.id}`);
    const data = await response.json();
    const scheduleList = document.getElementById("my-schedule-list");
    if (!scheduleList) return;
    scheduleList.innerHTML = "";
    if (data.subjects && data.subjects.length > 0) {
      data.subjects.forEach(name => {
        const li = document.createElement("li");
        li.textContent = name;
        scheduleList.appendChild(li);
      });
    } else {
      scheduleList.innerHTML = "등록된 과목이 없습니다.";
    }
  } catch (e) {
    console.error("renderMyScheduleList error:", e);
  }
}
// 과목 선택 셀렉트 박스 채우기
async function populateCourseSelect() {
  try {
    const response = await fetch("/api/schedules");
    const schedules = await response.json();
    const select = document.getElementById("review-course-select");
    if (!select) return;

    // 기존 옵션 초기화
    select.innerHTML = '<option value="">과목 선택</option>';

    // schedules에서 과목 이름으로 옵션 추가
    schedules.forEach(item => {
      const option = document.createElement("option");
      option.value = item.name;
      option.textContent = item.name;
      select.appendChild(option);
    });
  } catch (error) {
    console.error("과목 목록 불러오기 오류:", error);
  }
}

window.showView = showView;
window.showGroupSchedule = renderGroupSchedule;window.showGroupSchedule = renderGroupSchedule;