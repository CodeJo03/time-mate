// 시간표 렌더링 관련
export async function ensureAllSchedules() {
  if (!window._allSchedules) {
    const res = await fetch("/api/schedules");
    window._allSchedules = await res.json();
  }
  return window._allSchedules;
}

export function renderScheduleInGrid(grid, data) {
  // ...existing code...
}

export async function renderSchedule() {
  // ...existing code...
}

export async function renderIndividualSchedule(currentUser) {
  // ...existing code...
}

export async function renderGroupSchedule() {
  // ...existing code...
}
