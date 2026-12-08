// 다크 모드 설정 (ui.md 2장). 서버 레이아웃과 클라이언트 토글이 함께 쓴다.

// 고른 테마를 기억하는 localStorage 키
export const THEME_STORAGE_KEY = "theme";

// 페이지가 그려지기 전에 <html>에 .dark를 붙여 깜빡임을 막는다.
// 저장된 값이 없으면 시스템 설정을 따른다.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;
