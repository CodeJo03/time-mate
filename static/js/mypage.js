// ===== DOM =====
const userInfoForm = document.getElementById("userInfoForm");
const notification = document.getElementById("notification");
const notificationMessage = document.getElementById("notificationMessage");

/* ===== 전역 상태 ===== */
let currentUser = null;
let currentView = "dashboard";
let selectedRating = 0;
let scheduleData = [];

/* ===== 토큰 키 ===== */
const TOKEN_KEY = "tm_token";

/* ===== 초기 진입 처리 ===== */
document.addEventListener("DOMContentLoaded", () => {
  updateAuthButton();

  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  if (!hasToken) {
    openLoginModal();
    return;
  }
});

window.addEventListener("hashchange", () => {
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  if (!hasToken) {
    openLoginModal();
    return;
  }
});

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
// ===== 초기화 =====
document.addEventListener("DOMContentLoaded", () => {
  if (notification) notification.classList.add("hidden");

  // 마이페이지 전용 내비 바인딩 (.mypage-nav)
  document.querySelectorAll(".mypage-nav").forEach((btn) => {
    btn.addEventListener("click", () => goToView(btn.dataset.view));
  });

  // 프로필 폼 제출
  if (userInfoForm) userInfoForm.addEventListener("submit", handleProfileSubmit);

  // 이메일 실시간 검사
  const emailInput = document.getElementById("email");
  if (emailInput) {
    emailInput.addEventListener("input", (e) => {
      const email = e.target.value;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      e.target.style.borderColor = email && !emailRegex.test(email) ? "#dc3545" : "#ced4da";
    });
  }
});

// ===== 선택한 상단 메뉴로 이동 =====
function goToView(viewName) {
  window.location.href = `/#${viewName}`;
}

// ==== 홈으로 이동 ====
function goHome() {
  window.location.href = "/#dashboard";
}

// ===== 알림 =====
function showNotification(message, type = "success") {
  if (!notification || !notificationMessage) return;
  notificationMessage.textContent = message;
  notification.className = `notification ${type === "error" ? "error" : ""}`;
  setTimeout(() => { notification.classList.add("hidden"); }, 3000);
}

// ===== TODO: 이메일/학교 정보 수정 =====
async function handleProfileSubmit(e) {
  e.preventDefault();
  const formData = {
    user_id: document.getElementById("user_id")?.value || "",
    email: document.getElementById("email")?.value || "",
    school: document.getElementById("school")?.value || "",
  };

  try {
    const response = await fetch("/update_profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const result = await response.json();
    if (result.success) {
      showNotification(result.message, "success");
      const schoolEl = document.querySelector(".school-name");
      if (schoolEl) schoolEl.textContent = formData.school;
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    console.error("Error:", error);
    showNotification("네트워크 오류가 발생했습니다.", "error");
  }
}

// ===== TODO: 프로필 수정 및 계정 삭제 기능 =====
function openProfileModal() {
  alert("프로필 수정 기능은 추후 구현 예정입니다.");
}

async function confirmDeleteAccount() {
  if (!confirm("정말로 계정을 삭제하시겠습니까?")) return;
  try {
    const response = await fetch("/delete_account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: document.getElementById("user_id")?.value || "" }),
    });
    const result = await response.json();
    if (result.success) {
      alert(result.message);
      window.location.href = "/";
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    console.error("Error:", error);
    showNotification("네트워크 오류가 발생했습니다.", "error");
  }
}
