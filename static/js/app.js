// 전역 상태
let currentUser = null
let currentView = "dashboard"
let selectedRating = 0
let scheduleData = [] // sampleSchedule 대신 실제 데이터 저장

// 샘플 데이터
const sampleSchedule = [
  { id: 1, name: "수학", day: 1, startTime: 9, duration: 2, room: "101호", professor: "김교수", type: "math" },
  { id: 2, name: "물리학", day: 2, startTime: 10, duration: 1, room: "201호", professor: "이교수", type: "physics" },
  { id: 3, name: "화학", day: 3, startTime: 14, duration: 2, room: "301호", professor: "박교수", type: "chemistry" },
]

const sampleReviews = [
  { id: 1, course: "수학", rating: 4, content: "설명이 명확하고 이해하기 쉬웠습니다.", author: "익명" },
  { id: 2, course: "물리학", rating: 5, content: "실험 위주의 수업이 매우 흥미로웠습니다.", author: "익명" },
  { id: 3, course: "화학", rating: 3, content: "내용이 어려웠지만 교수님이 친절하셨습니다.", author: "익명" },
]

// 초기화
document.addEventListener("DOMContentLoaded", () => {
  // 로그인 상태 확인
  const token = localStorage.getItem("token")
  if (token) {
    showDashboard()
  } else {
    openLoginModal()
  }

  // 별점 이벤트 리스너
  setupRatingStars()
})

// === 모달 열고 닫기 ===
function openLoginModal() {
  document.getElementById('login-modal')?.classList.remove('hidden');
  document.getElementById('signup-modal')?.classList.add('hidden');
}

function closeLoginModal() {
  document.getElementById('login-modal')?.classList.add('hidden');
}

function openSignupModal() {
  document.getElementById('signup-modal')?.classList.remove('hidden');
  document.getElementById('login-modal')?.classList.add('hidden');
}

function closeSignupModal() {
  document.getElementById('signup-modal')?.classList.add('hidden');
}

/* ---------- 공통: 뷰/모달 전환 유틸 ---------- */
function hideAllAuthModals() {
  document.getElementById('login-modal')?.classList.add('hidden');
  document.getElementById('signup-modal')?.classList.add('hidden');
  document.getElementById('find-id-modal')?.classList.add('hidden');
  document.getElementById('find-pw-modal')?.classList.add('hidden');
}

/* ---------- 로그인/회원가입 모달 스위치 기존 함수 유지 ---------- */
function openLoginModal() {
  hideAllAuthModals();
  document.getElementById('login-modal')?.classList.remove('hidden');
}
function closeLoginModal() { document.getElementById('login-modal')?.classList.add('hidden'); }
function openSignupModal() {
  hideAllAuthModals();
  document.getElementById('signup-modal')?.classList.remove('hidden');
}
function closeSignupModal() { document.getElementById('signup-modal')?.classList.add('hidden'); }

function switchToSignupModal(e) { e?.preventDefault?.(); openSignupModal(); }
function switchToLoginModal(e)  { e?.preventDefault?.(); openLoginModal(); }

/* ---------- [추가] 아이디 찾기 / 비밀번호 찾기 모달 ---------- */
function openFindIdModal() {
  hideAllAuthModals();
  document.getElementById('find-id-modal')?.classList.remove('hidden');
}
function closeFindIdModal() { document.getElementById('find-id-modal')?.classList.add('hidden'); }

function openFindPwModal() {
  hideAllAuthModals();
  document.getElementById('find-pw-modal')?.classList.remove('hidden');
}
function closeFindPwModal() { document.getElementById('find-pw-modal')?.classList.add('hidden'); }

/* 스위치 링크 핸들러 */
function switchToFindIdModal(e) { e?.preventDefault?.(); openFindIdModal(); }
function switchToFindPwModal(e) { e?.preventDefault?.(); openFindPwModal(); }

/* ---------- [추가] 아이디/비번 찾기 폼 핸들러 (샘플) ---------- */
async function handleFindId(event) {
  event.preventDefault();
  const inputs = event.target.querySelectorAll('input');
  const name = inputs[0]?.value?.trim();
  const studentId = inputs[1]?.value?.trim();

  // TODO: /api/find-id 같은 엔드포인트가 준비되면 실제로 호출
  // 지금은 데모로 alert만
  alert(`아이디(이메일) 찾기 요청\n이름: ${name}\n학번: ${studentId}\n\n※ 백엔드 API 연결 후 실제 결과를 표시하세요.`);
}

async function handleFindPw(event) {
  event.preventDefault();
  const email = event.target.querySelector('input[type="email"]')?.value?.trim();

  // TODO: /api/reset-password 같은 엔드포인트가 준비되면 실제로 호출
  alert(`임시 비밀번호 발송 요청\n이메일: ${email}\n\n※ 백엔드 API 연결 후 실제 발송/결과를 처리하세요.`);
}

/* ---------- [추가] 헤더 로고 클릭 시 홈으로 ---------- */
function goHome() {
  // 어떤 화면에서든 메인 대시보드 + 'dashboard' 뷰로
  document.getElementById('main-dashboard')?.classList.remove('hidden');
  hideAllAuthModals();
  showView('dashboard');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// === 링크 전환 핸들러 ===
function switchToSignupModal(e) {
  e?.preventDefault?.();
  openSignupModal();
}
function switchToLoginModal(e) {
  e?.preventDefault?.();
  openLoginModal();
}

// === 첫 진입: 토큰 없으면 로그인 모달만 노출 ===
const TOKEN_KEY = 'tm_token';

window.addEventListener('DOMContentLoaded', () => {
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  if (hasToken) {
    // 이미 로그인한 상태면 대시보드 보이기 (프로젝트의 기존 함수 사용)
    // 예: showDashboard();
    document.getElementById('main-dashboard')?.classList.remove('hidden');
  } else {
    openLoginModal(); // 로그인 모달만 처음에 띄움
  }
});

async function handleLogin(event) {
  event.preventDefault()
  const formData = new FormData(event.target)
  const email = formData.get("email") || event.target.querySelector('input[type="email"]').value
  const password = formData.get("password") || event.target.querySelector('input[type="password"]').value

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (response.ok) {
      localStorage.setItem("token", data.token)
      currentUser = data.user
      showDashboard()
      // closeModal() 호출 삭제
      console.log("success")
    } else {
      alert(data.message || "로그인에 실패했습니다.")
    }
  } catch (error) {
    console.error("Login error:", error)
    alert("로그인 중 오류가 발생했습니다.")
  }
}

async function handleSignup(event) {
  event.preventDefault()
  const formData = new FormData(event.target)
  const inputs = event.target.querySelectorAll("input")

  const userData = {
    email: inputs[0].value,
    user_id: inputs[1].value,
    password: inputs[2].value,
    name: inputs[3].value,
    school: inputs[4].value,
    origin_answer: inputs[5].value
  }

  try {
    const response = await fetch("/api/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    })

    const data = await response.json()

    if (response.ok) {
      alert("회원가입이 완료되었습니다. 로그인해주세요.")
      openLoginModal() // showLogin() 대신 openLoginModal() 사용
    } else {
      alert(data.message || "회원가입에 실패했습니다.")
    }
  } catch (error) {
    console.error("Signup error:", error)
    alert("회원가입 중 오류가 발생했습니다.")
  }
}

function logout() {
  localStorage.removeItem("token")
  currentUser = null
  showAuthModal()
}

class TimeMateCalendar {
  constructor() {
    this.currentDate = new Date();
    this.today = new Date();
    this.events = {
      '2025-09-01': 'Labor Day'
    };

    this.init();
  }

  init() {
    this.renderCalendar();
    this.bindEvents();
    this.updateDDay();
  }

  bindEvents() {
    document.getElementById('prevMonth').addEventListener('click', () => {
      this.currentDate.setMonth(this.currentDate.getMonth() - 1);
      this.renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
      this.currentDate.setMonth(this.currentDate.getMonth() + 1);
      this.renderCalendar();
    });

    document.querySelector('.today-btn').addEventListener('click', () => {
      this.currentDate = new Date();
      this.renderCalendar();
    });

    document.getElementById('prevDay').addEventListener('click', () => {
      this.changeMenuDate(-1);
    });

    document.getElementById('nextDay').addEventListener('click', () => {
      this.changeMenuDate(1);
    });
  }

  renderCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    // 달 이름
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    document.querySelector('.calendar-title').textContent = `${monthNames[month]} ${year}`;

    // 이번달 첫날, 마지막 날 계산
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    // 전달 마지막 날 표시
    const prevMonth = new Date(year, month, 0);
    const daysInPrevMonth = prevMonth.getDate();

    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';

    // 전달
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const dayElement = this.createDayElement(day, 'other-month');
      calendarDays.appendChild(dayElement);
    }

    // 이번달
    for (let day = 1; day <= daysInMonth; day++) {
      const dayElement = this.createDayElement(day);

      // 오늘 날짜 표시
      if (
        year === this.today.getFullYear() &&
        month === this.today.getMonth() &&
        day === this.today.getDate()
      ) {
        dayElement.classList.add('today');
      }

      // 이벤트 확인
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      if (this.events[dateString]) {
        dayElement.classList.add('has-event');
      }

      calendarDays.appendChild(dayElement);
    }

    // 다음달
    const totalCells = calendarDays.children.length;
    const remainingCells = 42 - totalCells; // 달력 형태

    for (let day = 1; day <= remainingCells; day++) {
      const dayElement = this.createDayElement(day, 'other-month');
      calendarDays.appendChild(dayElement);
    }
  }

  createDayElement(day, className = '') {
    const dayElement = document.createElement('div');
    dayElement.className = `calendar-day ${className}`;
    dayElement.textContent = day;

    dayElement.addEventListener('click', () => {
      // 이전 선택 삭제하기
      document.querySelectorAll('.calendar-day.selected').forEach(el => {
        el.classList.remove('selected');
      });

      // 현재 선택 반영하기
      if (!className.includes('other-month')) {
        dayElement.classList.add('selected');
      }
    });

    return dayElement;
  }

  updateDDay() {
    // 디데이 계산 샘플
    const satDate = new Date(2025, 11, 13);
    const today = new Date();
    const diffTime = satDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    document.querySelector('.dday-count').textContent = `D - ${diffDays}`;
  }

  changeMenuDate(direction) {
    const menuDateElement = document.querySelector('.menu-date-sub');
    const currentDateText = menuDateElement.textContent;
    const [year, month, day] = currentDateText.split('.').map(num => parseInt(num));

    const menuDate = new Date(year, month - 1, day);
    menuDate.setDate(menuDate.getDate() + direction);

    const newDateString = `${menuDate.getFullYear()}.${String(menuDate.getMonth() + 1).padStart(2, '0')}.${String(menuDate.getDate()).padStart(2, '0')}`;
    menuDateElement.textContent = newDateString;

    this.updateMenuItems(menuDate);
  }

  updateMenuItems(date) {
    // 급식 데이터 샘플
    const menus = [
      ['현미밥', '닭강정', '마카로니 샐러드', '순두부찌개', '배추김치', '제철 컵과일'],
      ['백미밥', '돈까스', '양배추샐러드', '된장찌개', '깍두기', '요구르트'],
      ['잡곡밥', '불고기', '시금치나물', '미역국', '김치', '과일'],
      ['현미밥', '생선구이', '콩나물무침', '계란국', '열무김치', '우유'],
      ['백미밥', '치킨카레', '피클', '콘스프', '배추김치', '푸딩']
    ];

    const dayOfWeek = date.getDay();
    const todayMenu = menus[dayOfWeek % menus.length];

    const menuItems = document.querySelectorAll('.menu-item');
    todayMenu.forEach((item, index) => {
      if (menuItems[index]) {
        menuItems[index].textContent = item;
      }
    });
  }
}

// 시작 시 캘린더 불러오기
document.addEventListener('DOMContentLoaded', () => {
  new TimeMateCalendar();

  // 상호작용 기능 추가
  addInteractiveFeatures();
});

function addInteractiveFeatures() {
  // 마우스 올려놨을 때 효과
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();

      document.querySelectorAll('.nav-item').forEach(nav => {
        nav.classList.remove('active');
      });

      item.classList.add('active');
    });
  });

  // 명언 샘플 데이터
  const motivationalMessages = [
    '오늘 걷지 않으면 내일 뛰어야 한다',
    '성공은 준비된 자에게 온다',
    '꿈을 이루는 것은 불가능이 아니다',
    '노력은 배신하지 않는다',
    '오늘의 나는 어제의 나보다 발전했다'
  ];

  let messageIndex = 0;
  setInterval(() => {
    messageIndex = (messageIndex + 1) % motivationalMessages.length;
    document.querySelector('.motivation-card p').textContent = motivationalMessages[messageIndex];
  }, 10000); // 10초마다 바꾸기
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
      const response = await fetch("/api/my-schedule")
      scheduleData = await response.json()
    } catch (error) {
      grid.innerHTML = "<p>시간표 데이터를 불러올 수 없습니다.</p>"
      return
    }
  }

  // 헤더 생성
  const days = ["", "월", "화", "수", "목", "금"]
  days.forEach((day) => {
    const dayHeader = document.createElement("div")
    dayHeader.className = "day-header"
    dayHeader.textContent = day
    grid.appendChild(dayHeader)
  })

  // 시간 슬롯 생성
  for (let hour = 9; hour <= 20; hour++) {
    const timeSlot = document.createElement("div")
    timeSlot.className = "time-slot"
    timeSlot.textContent = `${hour}:00`
    grid.appendChild(timeSlot)

    for (let day = 1; day <= 5; day++) {
      const slot = document.createElement("div")
      slot.className = "schedule-slot"
      slot.dataset.day = day
      slot.dataset.hour = hour

      // 해당 시간에 수업이 있는지 확인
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

async function renderIndividualSchedule() {
  const grid = document.getElementById("individual-schedule")
  grid.innerHTML = ""

  // 내 과목만 받아오기
  try {
    const response = await fetch(`/api/my-schedule?user_id=${currentUser.id}`)
    const mySchedule = await response.json()

    // 개인 시간표만 렌더링
    renderScheduleInGridWithData(grid, mySchedule)
  } catch (error) {
    grid.innerHTML = "<p>개인 시간표 데이터를 불러올 수 없습니다.</p>"
  }
}

function renderGroupSchedule() {
  const grid = document.getElementById("group-schedule")
  renderScheduleInGrid(grid)

  // 그룹 목록 렌더링
  const groupList = document.getElementById("group-list")
  groupList.innerHTML = `
    <div class="group-item">
      <span>스터디 그룹 1</span>
      <button onclick="toggleGroup(1)">토글</button>
    </div>
    <div class="group-item">
      <span>스터디 그룹 2</span>
      <button onclick="toggleGroup(2)">토글</button>
    </div>
  `
}

// 공통 렌더링 함수(데이터를 인자로 받음)
function renderScheduleInGridWithData(grid, data) {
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

      const classItem = data.find(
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
  const container = document.getElementById("reviews-container")
  if (!container) return

  try {
    const response = await fetch("/api/reviews")
    const reviewList = await response.json()

    if (!Array.isArray(reviewList) || reviewList.length === 0) {
      container.innerHTML = "<p>등록된 강의평가가 없습니다.</p>"
      return
    }

    container.innerHTML = reviewList
      .map(
        (review) => `
          <div class="review-item">
            <h5>${review.course}</h5>
            <div class="rating">
              ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}
            </div>
            <div class="comments">
              ${review.comments.map(c => `
                <p>${c.content}</p>
                <small>작성자: ${c.author}</small>
                <small>작성일: ${c.createdAt ? c.createdAt.split("T")[0] : ""}</small>
              `).join("")}
            </div>
          </div>
        `,
      )
      .join("")
  } catch (error) {
    container.innerHTML = "<p>강의평가 데이터를 불러올 수 없습니다.</p>"
    console.error("리뷰 불러오기 오류:", error)
  }
}

function setupRatingStars() {
  const stars = document.querySelectorAll(".star")
  stars.forEach((star, index) => {
    star.addEventListener("click", () => {
      selectedRating = index + 1
      updateStarDisplay()
    })

    star.addEventListener("mouseover", () => {
      highlightStars(index + 1)
    })
  })

  document.getElementById("rating-stars").addEventListener("mouseleave", () => {
    updateStarDisplay()
  })
}

function highlightStars(rating) {
  const stars = document.querySelectorAll(".star")
  stars.forEach((star, index) => {
    if (index < rating) {
      star.classList.add("active")
    } else {
      star.classList.remove("active")
    }
  })
}

function updateStarDisplay() {
  highlightStars(selectedRating)
}

async function submitReview(event) {
  event.preventDefault()
  const formData = new FormData(event.target)
  const course = formData.get("course") || event.target.querySelector("select").value
  const content = formData.get("content") || event.target.querySelector("textarea").value

  if (selectedRating === 0) {
    alert("평점을 선택해주세요.")
    return
  }

  const reviewData = {
    course,
    rating: selectedRating,
    content,
  }

  try {
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(reviewData),
    })

    const data = await response.json()

    if (response.ok) {
      alert("강의평가가 제출되었습니다.")
      event.target.reset()
      selectedRating = 0
      updateStarDisplay()
      renderReviews()
    } else {
      alert(data.message || "강의평가 제출에 실패했습니다.")
    }
  } catch (error) {
    console.error("Review submission error:", error)
    alert("강의평가 제출 중 오류가 발생했습니다.")
  }
}

// 기타 유틸리티 함수들
function addGroup() {
  const groupName = prompt("그룹 이름을 입력하세요:")
  if (groupName) {
    // TODO: 서버에 그룹 추가 요청
    console.log("Adding group:", groupName)
  }
}

function toggleGroup(groupId) {
  // TODO: 그룹 표시/숨김 토글
  console.log("Toggling group:", groupId)
}

function editClass(classId) {
  // TODO: 수업 편집 모달 표시
  console.log("Editing class:", classId)
}

function deleteClass(classId) {
  if (confirm("이 수업을 삭제하시겠습니까?")) {
    // TODO: 서버에 삭제 요청

  }
}

async function fetchMySchedule() {
  if (!currentUser) return;
  const response = await fetch(`/api/my-schedule?user_id=${currentUser.id}`);
  const data = await response.json();
  // 스케쥴 리스트에 추가
  const scheduleList = document.getElementById("my-schedule-list");
  scheduleList.innerHTML = "";
  data.subjects.forEach(name => {
    const li = document.createElement("li");
    li.textContent = name;
    scheduleList.appendChild(li);
  });
}

// 개인 시간표 뷰가 활성화될 때 호출되는 부분에 아래 코드 추가
async function renderMyScheduleList() {
  if (!currentUser) return;
  try {
    const response = await fetch(`/api/my-schedule?user_id=${currentUser.id}`);
    const data = await response.json();
    const scheduleList = document.getElementById("my-schedule-list");
    scheduleList.innerHTML = "";
    if (data.subjects && data.subjects.length > 0) {
      data.subjects.forEach(name => {
        const li = document.createElement("li");
        li.textContent = name;
        scheduleList.appendChild(li);
      });
    } else {
      scheduleList.innerHTML = "<li>등록된 과목이 없습니다.</li>";
    }
  } catch (error) {
    console.error("개인 시간표 불러오기 오류:", error);
  }
}

// 개인 시간표 뷰가 보일 때 호출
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
