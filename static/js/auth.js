// 인증 관련 함수들
export const TOKEN_KEY = "tm_token";

export function hideAllAuthModals() {
  document.getElementById("login-modal")?.classList.add("hidden");
  document.getElementById("signup-modal")?.classList.add("hidden");
  document.getElementById("find-id-modal")?.classList.add("hidden");
  document.getElementById("find-pw-modal")?.classList.add("hidden");
}
export function openLoginModal() {
  hideAllAuthModals();
  document.getElementById("login-modal")?.classList.remove("hidden");
}
export function closeLoginModal() {
  document.getElementById("login-modal")?.classList.add("hidden");
}
export function openSignupModal() {
  hideAllAuthModals();
  document.getElementById("signup-modal")?.classList.remove("hidden");
}
export function closeSignupModal() {
  document.getElementById("signup-modal")?.classList.add("hidden");
}
export function openFindIdModal() {
  hideAllAuthModals();
  document.getElementById("find-id-modal")?.classList.remove("hidden");
}
export function closeFindIdModal() {
  document.getElementById("find-id-modal")?.classList.add("hidden");
}
export function openFindPwModal() {
  hideAllAuthModals();
  document.getElementById("find-pw-modal")?.classList.remove("hidden");
}
export function closeFindPwModal() {
  document.getElementById("find-pw-modal")?.classList.add("hidden");
}
export function switchToSignupModal(e) { e?.preventDefault?.(); openSignupModal(); }
export function switchToLoginModal(e) { e?.preventDefault?.(); openLoginModal(); }
export function switchToFindIdModal(e) { e?.preventDefault?.(); openFindIdModal(); }
export function switchToFindPwModal(e) { e?.preventDefault?.(); openFindPwModal(); }

export async function handleLogin(event, setCurrentUser, updateAuthButton, showView, applyHashRoute) {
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
      setCurrentUser(data.user);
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

export async function handleSignup(event) {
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

export function logout(setCurrentUser, updateAuthButton) {
  localStorage.removeItem(TOKEN_KEY);
  setCurrentUser(null);
  updateAuthButton();
  openLoginModal();
}

export function updateAuthButton() {
  const authBtn = document.getElementById("auth-btn");
  if (!authBtn) return;
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  authBtn.textContent = hasToken ? "로그아웃" : "로그인";
}

export function toggleAuth(logoutFn, updateAuthButton, openLoginModal) {
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  if (hasToken) {
    logoutFn();
    updateAuthButton();
  } else {
    openLoginModal();
  }
}