import { CALORIE_GOAL } from "./data";
import type { ActiveWorkout, FitAppState, RoutineCategory } from "./types";

export type Screen =
  | "splash"
  | "onb"
  | "login"
  | "signup"
  | "forgot"
  | "home"
  | "activity"
  | "nutrition"
  | "profile"
  | "workout"
  | "routines"
  | "neww"
  | "pick"
  | "detail"
  | "summary"
  | "notif"
  | "community"
  | "generic";

export interface ViewContext {
  applicationState: FitAppState;
  activeWorkout: ActiveWorkout | null;
  onboardingStep: number;
  searchQuery: string;
  exerciseFilter: string;
  routineCategory: RoutineCategory;
  selectedExercises: string[];
  genericPageTitle: string;
  caloriesConsumed: () => number;
  caloriesBurned: () => number;
  remainingCalories: () => number;
  formatNumber: (value: number) => string;
  clock: () => string;
  exerciseList: () => string;
  getExerciseMetadata: (name: string) => readonly [string, string, string] | [string, string];
}

const escapeHtml = (value: string | number): string =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const ring = (percentage: number, size: number): string => {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, percentage));
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="${radius}" fill="none" stroke="#5a3a0e" stroke-width="9"/><circle cx="50" cy="50" r="${radius}" fill="none" stroke="#ff8c00" stroke-width="9" stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${circumference * (1 - progress)}"/></svg>`;
};

const header = (context: ViewContext): string =>
  `<div class="top"><div class="logo">🤸</div><div><button class="ic ${context.applicationState.notes.length ? "dot" : ""}" data-a="go" data-p="notif">🔔</button><button class="ic" data-a="menu">☰</button></div></div>`;

const back = (title: string): string =>
  `<div class="top"><button class="ic" data-a="bk">‹</button><h1 class="h" style="font-size:15px">${escapeHtml(title)}</h1><span style="width:20px"></span></div>`;

const field = (id: string, placeholder: string, type = "text"): string =>
  `<input id="${id}" type="${type}" placeholder="${escapeHtml(placeholder)}">`;

export function renderScreen(screen: Screen, context: ViewContext): string {
  const state = context.applicationState;
  switch (screen) {
    case "splash":
      return `<div style="height:80vh;display:grid;place-items:center"><div class="logo" style="width:110px;height:110px;font-size:50px">🤸</div></div>`;
    case "onb": {
      const slides = [
        ["🏃", "Aktivitas", "GPS AKTIF. DATA AKURAT.", "SEJAK LANGKAH PERTAMA.", "Pantau aktivitas lari, bersepeda, dan gym secara langsung."],
        ["📋", "Nutrisi", "CATAT MAKAN.", "SELESAI DALAM 45 DETIK.", "Scan barcode atau cari makanan lokal favoritmu. Kalori terhitung otomatis."],
        ["📊", "Progress", "DATA KAMU.", "INSIGHT YANG BERBICARA.", "Grafik mingguan dan ringkasan otomatis bahasa Indonesia."],
      ];
      const slide = slides[context.onboardingStep] ?? slides[0];
      return `<div class="ob"><div class="card"><div class="ill">${slide[0]}</div><span class="tag" style="align-self:flex-start">${slide[1]}</span><p class="h" style="color:#fff;margin:10px 0 2px;font-size:13px">${slide[2]}</p><p class="h" style="font-size:13px">${slide[3]}</p><p class="muted" style="margin-top:10px">${slide[4]}</p></div><div class="row" style="margin-top:30px"><button class="btn o" style="width:80px;margin:0;border-radius:20px" data-a="obend">SKIP</button><div class="pg">${[0, 1, 2].map((index) => `<i class="${index === context.onboardingStep ? "a" : ""}"></i>`).join("")}</div><button class="dots" style="width:36px;height:36px" data-a="obnext">▶</button></div></div>`;
    }
    case "login":
      return `<div class="auth"><div class="logo">🤸</div><div class="card"><h1>Welcome Back</h1><p class="muted">Satu langkah lebih dekat menuju target kebugaranmu</p>${field("em", "Enter your gmail", "email")}${field("pw", "Password", "password")}<button class="btn" data-a="login">Login</button><p class="muted" style="margin:10px 0;text-align:left">Doesn't have an account? <b data-a="go" data-p="signup" style="cursor:pointer;color:#ddd">Register</b> · <b data-a="go" data-p="forgot" style="cursor:pointer;color:#ddd">Forgot?</b></p><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Google">G Log in with Google</button><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Apple"> Log in with Apple</button></div></div>`;
    case "signup":
      return `<div class="auth"><div class="logo">🤸</div><div class="card"><h1>Get Started</h1><p class="muted">Satu langkah awal menuju target berat badan dan kebugaran ideal.</p>${field("em", "Enter your gmail", "email")}${field("pw", "Password", "password")}${field("pw2", "Confirm Password", "password")}<button class="btn" data-a="signup">Sign Up</button><p class="muted" style="margin:10px 0;text-align:left">Already have an account? <b data-a="go" data-p="login" style="cursor:pointer;color:#ddd">Login</b></p><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Google">G Sign Up with Google</button><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Apple"> Sign Up with Apple</button></div></div>`;
    case "forgot":
      return `<button class="ic" data-a="bk" style="background:var(--o);color:#111;border-radius:50%;width:30px;height:30px">‹</button><div class="auth" style="padding-top:20px"><div class="logo">🤸</div><div class="card"><h1>Forgot Password</h1><p class="muted">Fill this form with your email, and we will send you link to change your password</p>${field("em", "Enter your gmail", "email")}<button class="btn" data-a="reset">Reset Password</button></div></div>`;
    case "home": {
      const lastWorkout = state.hist[state.hist.length - 1];
      return `${header(context)}<div class="card"><h2>Calories</h2><div class="row"><div class="ring">${ring(1 - context.remainingCalories() / CALORIE_GOAL, 110)}<div>${context.formatNumber(context.remainingCalories())}<span class="muted" style="font-family:Inter">Remaining</span></div></div><div><p class="muted">Base Goal</p><p class="big">${context.formatNumber(CALORIE_GOAL)}</p><p class="muted">Food</p><p class="big">${context.formatNumber(context.caloriesConsumed())}</p><p class="muted">Excercise</p><p class="big">${context.formatNumber(context.caloriesBurned())}</p></div></div></div><div class="card"><h2>Latihan Sebelumnya</h2>${lastWorkout ? `<p style="color:var(--o);margin-bottom:6px">${escapeHtml(lastWorkout.name)}</p>${lastWorkout.ex.map((exercise) => `<div class="row" style="margin:4px 0"><span>• ${escapeHtml(exercise)}</span></div>`).join("")}<p class="muted">${lastWorkout.min} mnt · ${lastWorkout.kcal} kkal</p>` : `<p style="color:var(--o)">Cardio</p><div class="row"><span>• Warm up</span><span>1 menit</span></div><div class="row"><span>• Walk</span><span>200m</span></div><div class="row"><span>• Run</span><span>25km</span></div>`}</div><div class="card"><h2>Discover</h2><div class="grid"><button class="tile" data-a="go" data-p="nutrition"><b>🍽</b>Nutrition</button><button class="tile" data-a="go" data-p="community"><b>👥</b>Community</button></div></div>`;
    }
    case "workout": {
      const active = context.activeWorkout;
      const recentWorkouts = state.hist.slice(-3).reverse();
      return `${header(context)}${active ? `<div style="background:var(--o);color:#111;border-radius:10px;padding:14px;margin-bottom:14px;cursor:pointer" data-a="go" data-p="detail"><p style="font-size:9px;font-weight:600">ACTIVE WORKOUT</p><div class="row"><span class="h" style="color:#111;font-size:16px">${escapeHtml(active.name)}</span><span class="h" style="color:#111" id="clk">${context.clock()}</span></div><p style="font-size:10px">${active.ex.map((exercise) => escapeHtml(exercise.n)).join(" • ")}</p></div>` : ""}<div class="card"><h2>Categories</h2><div class="grid"><button class="tile" data-a="routineCategory" data-p="cardio"><b>🏃</b>Cardio<br><small class="muted">Fat loss, gain energy</small></button><button class="tile" data-a="routineCategory" data-p="strength"><b>🏋</b>Strength<br><small class="muted">Gain muscle, more weight</small></button></div></div><div class="card"><h2>Last Exercise</h2>${recentWorkouts.map((workout) => `<div class="item"><b>${escapeHtml(workout.name.toUpperCase())}</b><small>${workout.min} mnt · ${workout.kcal} kkal · ${workout.sets} set</small></div>`).join("") || '<p class="muted">Belum ada latihan.</p>'}</div>`;
    }
    case "routines": {
      const routines = state.routines[context.routineCategory];
      return `${header(context)}<h1 class="h" style="margin-bottom:10px">${context.routineCategory}</h1><div class="card"><div class="row"><h2>My Routine</h2><span class="tag">${routines.length} Routine</span></div>${routines.map((routine, index) => `<div class="item" style="cursor:default"><div class="row"><b style="color:#fff">${escapeHtml(routine.n.toUpperCase())}</b><button class="dots" data-a="delr" data-p="${index}">−</button></div><small>60min</small><small>${escapeHtml(routine.d)}</small><button class="btn" data-a="startr" data-p="${index}">Start Routine</button></div>`).join("")}<div class="row"><button class="btn" data-a="newW">＋ New Workout</button><button class="btn o" data-a="explore">Explore</button></div></div>`;
    }
    case "neww": {
      const exercises = context.activeWorkout?.ex ?? [];
      return `${back(context.routineCategory)}${exercises.length ? `${exercises.map((exercise, index) => `<div class="item" data-a="go" data-p="detail"><div class="row"><span>${escapeHtml(exercise.n)}<small>${escapeHtml(context.getExerciseMetadata(exercise.n)[1])}</small></span><button class="dots" data-a="rmex" data-p="${index}">−</button></div></div>`).join("")}<button class="btn" data-a="go" data-p="pick">＋ Add Exercise</button><button class="btn o" data-a="saver">Save Work Out as Routine</button><button class="btn" data-a="go" data-p="detail" style="margin-top:20px">Mulai Latihan</button>` : `<div class="card" style="text-align:center;padding:30px"><div style="font-size:30px">🏋</div><h2 style="font-size:17px;margin:8px 0">Get Started</h2><p>Add an excercise to start your workout</p></div><button class="btn" data-a="go" data-p="pick">＋ Add Exercise</button>`}`;
    }
    case "pick":
      return `${back("New Exercise")}<div class="row"><input id="sq" placeholder="🔍 Search" value="${escapeHtml(context.searchQuery)}" style="margin:0"><button class="dots" style="width:40px;height:38px;border-radius:8px" data-a="filt">⛃</button></div><div id="list" style="margin-top:14px">${context.exerciseList()}</div><button class="btn" data-a="addw" style="position:sticky;bottom:0">Add to Workout (${context.selectedExercises.length})</button>`;
    case "detail": {
      const workout = context.activeWorkout;
      return `${back(workout?.name ?? "")}${workout ? `${workout.ex.map((exercise, exerciseIndex) => `<div class="card"><div class="row"><div><b style="color:var(--o)">${escapeHtml(exercise.n)}</b><small class="muted" style="display:block">${escapeHtml(context.getExerciseMetadata(exercise.n)[1])}</small></div><button class="dots" data-a="rmex" data-p="${exerciseIndex}">−</button></div><table><tr class="muted"><th></th><th>Set</th><th>Previous</th><th>Kg</th><th>Reps</th><th>✓</th></tr>${exercise.sets.map((set, setIndex) => `<tr><td data-a="delset" data-p="${exerciseIndex},${setIndex}" style="cursor:pointer">🗑</td><td>${setIndex + 1}</td><td>${set.p}</td><td><input data-i="${exerciseIndex},${setIndex},kg" value="${set.kg}" type="number"></td><td><input data-i="${exerciseIndex},${setIndex},r" value="${set.r}" type="number"></td><td><input type="checkbox" data-i="${exerciseIndex},${setIndex},d" ${set.d ? "checked" : ""} style="width:16px;margin:0"></td></tr>`).join("")}</table><button class="btn" data-a="addset" data-p="${exerciseIndex}">Add Set</button></div>`).join("")}<button class="btn o" data-a="go" data-p="pick">＋ Add Exercise</button><button class="btn" data-a="finish">Finish</button>` : ""}`;
    }
    case "summary":
      return `${back("Ringkasan Hari Ini")}<h2 style="font-size:16px">Kalori Terbakar vs Asupan</h2><div class="grid"><div class="card"><p class="big" style="font-size:26px;color:var(--o)">${context.caloriesBurned()}</p><p class="muted">kkal terbakar</p></div><div class="card"><p class="big" style="font-size:26px">${context.formatNumber(context.caloriesConsumed())}</p><p class="muted">kkal asupan dari ${state.food.length} makanan</p></div></div><div class="card"><h2>Sisa kalori hari ini</h2><p class="big" style="font-size:14px">${context.formatNumber(context.remainingCalories())} kkal dari target ${context.formatNumber(CALORIE_GOAL)}</p><div class="bar"><i style="width:${Math.min(100, context.caloriesConsumed() / CALORIE_GOAL * 100)}%"></i></div></div><button class="btn" data-a="go" data-p="home">Kembali ke Home</button>`;
    case "activity": {
      const workoutCount = state.hist.length;
      const averageDuration = workoutCount ? Math.round(state.hist.reduce((total, item) => total + item.min, 0) / workoutCount) : 0;
      const totalCalories = state.hist.reduce((total, item) => total + item.kcal, 0);
      const trend = (previous: number, current: number): string =>
        `<span class="tag" style="background:#1e5a2e;color:#7f7">${current >= previous ? "+" : ""}${previous ? Math.round((current - previous) / previous * 100) : 0}%</span>`;
      return `${header(context)}<div class="card"><h2>Minggu ini vs minggu lalu</h2><table><tr class="muted"><th></th><th>Lalu</th><th>Ini</th><th>Tren</th></tr><tr><td>Sesi</td><td>2</td><td style="color:var(--o)">${workoutCount}</td><td>${trend(2, workoutCount)}</td></tr><tr><td>Durasi</td><td>30</td><td style="color:var(--o)">${averageDuration} mnt</td><td>${trend(30, averageDuration)}</td></tr><tr><td>Kalori</td><td>800</td><td style="color:var(--o)">${totalCalories}</td><td>${trend(800, totalCalories)}</td></tr></table></div><div class="card"><h2>Target Mingguan</h2><p class="big" style="color:var(--o)">${Math.min(workoutCount, 5)} / 5 sesi</p><div class="bar"><i style="width:${Math.min(100, workoutCount / 5 * 100)}%"></i></div></div><button class="btn" data-a="go" data-p="workout">Mulai Workout</button><button class="btn o" data-a="go" data-p="summary">Lihat Ringkasan Hari Ini</button>`;
    }
    case "nutrition":
      return `${header(context)}<div class="card"><h2>Nutrisi Hari Ini</h2><p class="big">${context.formatNumber(context.caloriesConsumed())} <span class="muted">kkal · Air ${state.water} ml · Berat ${state.weight} kg</span></p></div><div class="card"><div class="row"><h2>Makanan</h2><button class="dots" data-a="food">＋</button></div>${state.food.map((food, index) => `<div class="row" style="margin:8px 0"><span>${escapeHtml(food.n)}</span><span>${food.k} kkal <button class="dots" data-a="delf" data-p="${index}">×</button></span></div>`).join("") || '<p class="muted">Belum ada makanan.</p>'}</div><div class="grid"><button class="tile" data-a="water"><b>💧</b>+250 ml</button><button class="tile" data-a="weight"><b>⚖</b>Weight</button></div>`;
    case "profile": {
      const level = Math.floor(state.streak / 3) + 1;
      return `${header(context)}<div class="card"><b>${escapeHtml(state.me ?? "Guest")}</b><p class="muted">Workout total ${state.hist.length}</p></div><div class="card" style="text-align:center"><h2>Avatar kamu</h2><div style="font-size:60px">🔥</div><p class="h" style="font-size:12px">Level ${level} • Si Bara Semangat</p><div class="bar"><i style="width:${state.streak % 3 / 3 * 100}%"></i></div><p class="muted">Streak ${state.streak} hari</p></div><button class="btn o" data-a="logout">Logout</button><button class="btn o" data-a="reset2">Reset Data</button>`;
    }
    case "notif":
      return `${back("Notification")}<div class="card" style="min-height:300px;display:grid;place-content:center;text-align:center">${state.notes.length ? `${state.notes.map((note) => `<p style="margin:6px">${escapeHtml(note)}</p>`).join("")}<button class="btn" data-a="clrn">Hapus</button>` : `<div style="font-size:28px">🔔</div><b style="color:var(--o)">No recent notifications</b><p class="muted">We'll notify you when you have new activity or reminder</p>`}</div>`;
    case "community":
      return `${back("Community")}<div class="card muted" style="text-align:center">Belum ada postingan komunitas.</div>`;
    case "generic":
      return `${back(context.genericPageTitle)}<div class="card muted" style="text-align:center">Halaman ${escapeHtml(context.genericPageTitle)} segera hadir.</div>`;
  }
}
