// 메인 진입점 및 glue code
import { TOKEN_KEY, hideAllAuthModals, openLoginModal, updateAuthButton, handleLogin, handleSignup, logout, toggleAuth } from "./auth.js";
import { TimeMateCalendar } from "./calendar.js";
import { ensureAllSchedules, renderSchedule, renderIndividualSchedule, renderGroupSchedule } from "./schedule.js";
import { setupRatingStars, renderReviews, submitReview, populateCourseSelect } from "./review.js";
import { addInteractiveFeatures, goHome, showDashboard } from "./ui.js";

let currentUser = null;
let currentView = "dashboard";
let selectedRating = 0;
let scheduleData = [];

function setCurrentUser(user) { currentUser = user; }
function applyHashRoute() {
  const raw = (location.hash || "").replace("#", "").trim();
  const allowed = new Set(["dashboard", "individual", "group", "review"]);
  const view = allowed.has(raw) ? raw : "dashboard";
  showView(view);
}

function showView(viewName) {
  // ...existing code...
}

window.showView = showView;

// DOMContentLoaded, hashchange 등 이벤트 바인딩
// ...existing code...
