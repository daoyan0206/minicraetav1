/* =========================================================
   全局状态（与 data.js 解耦，避免视图模块与 app.js 循环依赖）
   ========================================================= */
import { loadState, saveState } from "./data.js";

export const state = loadState();
export function save() { saveState(state); }
