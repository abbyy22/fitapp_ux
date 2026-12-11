"use client";

import { useEffect, useRef } from "react";
import { CALORIE_GOAL, createExerciseSets, EXERCISES, getExerciseMetadata } from "@/lib/fitapp/data";
import { clearState, loadState, saveState } from "@/lib/fitapp/storage";
import type { ActiveWorkout, FitAppState, RoutineCategory } from "@/lib/fitapp/types";
import { renderScreen, type Screen, type ViewContext } from "@/lib/fitapp/views";

const MAIN_SCREENS: Screen[] = ["home", "activity", "nutrition", "profile", "workout", "routines"];
const KNOWN_SCREENS: Screen[] = [
  "splash", "onb", "login", "signup", "forgot", "home", "activity", "nutrition",
  "profile", "workout", "routines", "neww", "pick", "detail", "summary", "notif",
  "community", "generic",
];

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

function isScreen(value: string): value is Screen {
  return KNOWN_SCREENS.includes(value as Screen);
}

export default function FitApp() {
  const appRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const app = appRef.current;
    if (!app) return;

    let applicationState: FitAppState = loadState();
    let currentScreen: Screen = "splash";
    let navigationHistory: Screen[] = [];
    let activeWorkout: ActiveWorkout | null = null;
    let onboardingStep = 0;
    let searchQuery = "";
    let exerciseFilter = "All";
    let routineCategory: RoutineCategory = "strength";
    let selectedExercises: string[] = [];
    let genericPageTitle = "";
    let modalCallback: ((values: Array<string | undefined>) => boolean | void) | null = null;
    let workoutClockInterval: number | undefined;
    let toastTimer: number | undefined;

    const element = <T extends Element = HTMLElement>(selector: string): T | null =>
      app.querySelector<T>(selector);
    const save = (): void => saveState(applicationState);
    const getToday = (): string => new Date().toDateString();
    const caloriesConsumed = (): number => applicationState.food.reduce((total, food) => total + food.k, 0);
    const caloriesBurned = (): number =>
      applicationState.hist
        .filter((workout) => workout.day === getToday())
        .reduce((total, workout) => total + workout.kcal, 0);
    const remainingCalories = (): number => CALORIE_GOAL - caloriesConsumed() + caloriesBurned();
    const formatNumber = (value: number): string => value.toLocaleString("id-ID");
    const clock = (): string => {
      if (!activeWorkout) return "";
      const seconds = Math.floor((Date.now() - activeWorkout.t0) / 1000);
      return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    };

    const toast = (message: string): void => {
      const toastElement = element<HTMLElement>("#toast");
      if (!toastElement) return;
      toastElement.textContent = message;
      toastElement.className = "on";
      if (toastTimer !== undefined) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toastElement.className = "";
      }, 2200);
    };

    const close = (): void => {
      const overlay = element<HTMLElement>("#ov");
      if (overlay) overlay.className = "";
    };

    const exerciseList = (): string =>
      EXERCISES.filter(
        (exercise) =>
          (exerciseFilter === "All" || exercise[1] === exerciseFilter) &&
          exercise[0].toLowerCase().includes(searchQuery.toLowerCase()),
      )
        .map(
          (exercise) =>
            `<div class="item ${selectedExercises.includes(exercise[0]) ? "sel" : ""}" data-a="tp" data-p="${escapeHtml(exercise[0])}">${escapeHtml(exercise[0])}<small>${escapeHtml(exercise[1])}</small></div>`,
        )
        .join("") || '<p class="muted">Tidak ditemukan.</p>';

    const viewContext = (): ViewContext => ({
      applicationState,
      activeWorkout,
      onboardingStep,
      searchQuery,
      exerciseFilter,
      routineCategory,
      selectedExercises,
      genericPageTitle,
      caloriesConsumed,
      caloriesBurned,
      remainingCalories,
      formatNumber,
      clock,
      exerciseList,
      getExerciseMetadata,
    });

    const renderNavigation = (): void => {
      const nav = element<HTMLElement>("#nav");
      if (!nav) return;
      nav.className = MAIN_SCREENS.includes(currentScreen) ? "on" : "";
      const activeTab = currentScreen === "workout" || currentScreen === "routines" ? "home" : currentScreen;
      const tabs: Array<[string, string, string]> = [
        ["home", "⌂", "Home"],
        ["activity", "📈", "Activity"],
        ["plus", "＋", ""],
        ["nutrition", "🗒", "Nutrition"],
        ["profile", "👤", "Profile"],
      ];
      nav.innerHTML = tabs
        .map(([screen, icon, label]) =>
          screen === "plus"
            ? '<button class="plus" data-a="drawer">＋</button>'
            : `<button class="${activeTab === screen ? "a" : ""}" data-a="tab" data-p="${screen}"><b>${icon}</b>${label}</button>`,
        )
        .join("");
    };

    const render = (): void => {
      const view = element<HTMLElement>("#v");
      if (!view) return;
      view.className = ["splash", "onb", "login", "signup", "forgot"].includes(currentScreen) ? "np" : "";
      view.innerHTML = renderScreen(currentScreen, viewContext());
      view.scrollTop = 0;
      renderNavigation();

      if (workoutClockInterval !== undefined) window.clearInterval(workoutClockInterval);
      if (activeWorkout) {
        workoutClockInterval = window.setInterval(() => {
          const clockElement = element<HTMLElement>("#clk");
          if (clockElement) clockElement.textContent = clock();
        }, 1000);
      }
    };

    const go = (screen: Screen, back = false): void => {
      if (!back && currentScreen !== "splash") navigationHistory.push(currentScreen);
      currentScreen = screen;
      const overlay = element<HTMLElement>("#ov");
      if (overlay) overlay.className = "";
      render();
    };

    const back = (): void => {
      currentScreen = navigationHistory.pop() || "home";
      render();
    };

    const showSheet = (content: string): void => {
      const overlay = element<HTMLElement>("#ov");
      if (!overlay) return;
      overlay.innerHTML = `<div class="sheet">${content}</div>`;
      overlay.className = "on";
    };

    type FormField = readonly [string, string?];
    const showModal = (
      title: string,
      fields: FormField[],
      callback: (values: Array<string | undefined>) => boolean | void,
    ): void => {
      modalCallback = callback;
      showSheet(
        `<h2>${escapeHtml(title)}</h2>${fields
          .map(
            ([placeholder, type], index) =>
              `<input id="m${index}" placeholder="${escapeHtml(placeholder)}" type="${type ?? "text"}">`,
          )
          .join("")}<button class="btn" data-a="mok">OK</button><button class="btn o" data-a="close">Batal</button>`,
      );
    };

    const startWorkout = (name: string, exercises: string[]): void => {
      activeWorkout = {
        name,
        t0: Date.now(),
        ex: exercises.map((exerciseName) => ({ n: exerciseName, sets: createExerciseSets() })),
      };
    };

    const readInput = (selector: string): string | undefined =>
      element<HTMLInputElement>(selector)?.value;
    const email = (): string => (readInput("#em") ?? "").trim().toLowerCase();
    const password = (): string => readInput("#pw") ?? "";
    const isValidEmail = (value: string): boolean => /^\S+@\S+\.\S+$/.test(value);

    const actions: Record<string, () => void> = {
      go: () => {
        const screen = activeActionElement?.dataset.p;
        if (screen && isScreen(screen)) go(screen);
      },
      bk: back,
      close,
      tab: () => {
        const screen = activeActionElement?.dataset.p;
        if (!screen || !isScreen(screen)) return;
        navigationHistory = [];
        currentScreen = screen;
        close();
        render();
      },
      mok: () => {
        if (!modalCallback) return;
        const values = [0, 1, 2].map((index) => readInput(`#m${index}`));
        if (modalCallback(values) !== false) close();
      },
      obnext: () => {
        if (onboardingStep < 2) {
          onboardingStep += 1;
          render();
        } else {
          actions.obend();
        }
      },
      obend: () => {
        applicationState.seen = 1;
        save();
        go("login");
      },
      login: () => {
        const enteredEmail = email();
        const user = applicationState.users.find((candidate) => candidate.e === enteredEmail && candidate.p === password());
        if (!isValidEmail(enteredEmail)) return toast("Email tidak valid");
        if (!user) return toast("Email/password salah. Daftar dulu?");
        applicationState.me = user.e;
        save();
        navigationHistory = [];
        currentScreen = "home";
        render();
      },
      signup: () => {
        const enteredEmail = email();
        if (!isValidEmail(enteredEmail)) return toast("Email tidak valid");
        if (password().length < 6) return toast("Password min 6 karakter");
        if (password() !== readInput("#pw2")) return toast("Password tidak sama");
        if (applicationState.users.some((user) => user.e === enteredEmail)) return toast("Email sudah terdaftar");
        applicationState.users.push({ e: enteredEmail, p: password() });
        applicationState.me = enteredEmail;
        applicationState.notes.push("Selamat datang di FitApp!");
        save();
        navigationHistory = [];
        currentScreen = "home";
        render();
      },
      social: () => {
        const provider = activeActionElement?.dataset.p ?? "";
        applicationState.me = `${provider.toLowerCase()}.user@mail.com`;
        save();
        navigationHistory = [];
        currentScreen = "home";
        render();
        toast(`Masuk dengan ${provider}`);
      },
      reset: () => {
        const enteredEmail = email();
        if (!isValidEmail(enteredEmail)) return toast("Email tidak valid");
        toast(`Link reset dikirim ke ${enteredEmail}`);
        window.setTimeout(back, 1200);
      },
      menu: () => {
        const menu = document.createElement("div");
        menu.className = "menu";
        menu.innerHTML = [
          ["Recipes", "generic"],
          ["Workouts", "workout"],
          ["Goals", "activity"],
          ["Learn", "generic"],
          ["Community", "community"],
          ["Friends", "generic"],
          ["Setting", "profile"],
        ]
          .map(([title, screen]) => `<div data-a="mn" data-p="${screen}" data-g="${title}">${title}</div>`)
          .join("");
        app.append(menu);
      },
      mn: () => {
        genericPageTitle = activeActionElement?.dataset.g ?? "";
        const screen = activeActionElement?.dataset.p;
        if (screen && isScreen(screen)) go(screen);
      },
      drawer: () =>
        showSheet(
          '<div class="grid"><button class="tile" data-a="food"><b>🍽</b>Log Food</button><button class="tile" data-a="go" data-p="workout"><b>🏋</b>Workout</button><button class="tile" data-a="weight"><b>⚖</b>Weight</button><button class="tile" data-a="water"><b>💧</b>Water</button></div>',
        ),
      food: () =>
        showModal("Log Food", [["Nama makanan"], ["Kalori (kkal)", "number"]], (values) => {
          if (!values[0] || !(Number(values[1]) > 0)) {
            toast("Isi nama & kalori");
            return false;
          }
          applicationState.food.push({ n: values[0], k: Number(values[1]) });
          save();
          toast("Makanan dicatat");
          render();
        }),
      delf: () => {
        const index = Number(activeActionElement?.dataset.p);
        if (!Number.isInteger(index) || index < 0 || index >= applicationState.food.length) return;
        applicationState.food.splice(index, 1);
        save();
        render();
      },
      water: () => {
        applicationState.water += 250;
        save();
        close();
        toast(`Air total ${applicationState.water} ml`);
        render();
      },
      weight: () =>
        showModal("Weight (kg)", [["Berat badan", "number"]], (values) => {
          if (!(Number(values[0]) > 0)) {
            toast("Isi berat valid");
            return false;
          }
          applicationState.weight = Number(values[0]);
          save();
          toast("Berat disimpan");
          render();
        }),
      routineCategory: () => {
        const category = activeActionElement?.dataset.p;
        if (category !== "cardio" && category !== "strength") return;
        routineCategory = category;
        go("routines");
      },
      delr: () => {
        const index = Number(activeActionElement?.dataset.p);
        const routines = applicationState.routines[routineCategory];
        if (!Number.isInteger(index) || index < 0 || index >= routines.length) return;
        routines.splice(index, 1);
        save();
        render();
      },
      startr: () => {
        const index = Number(activeActionElement?.dataset.p);
        const routine = applicationState.routines[routineCategory][index];
        if (!routine) return;
        startWorkout(routine.n, routine.e);
        go("detail");
      },
      newW: () => {
        startWorkout("New Workout", []);
        go("neww");
      },
      explore: () => {
        selectedExercises = [];
        activeWorkout ??= { name: "New Workout", t0: Date.now(), ex: [] };
        go("pick");
      },
      tp: () => {
        const exerciseName = activeActionElement?.dataset.p;
        if (!exerciseName) return;
        selectedExercises = selectedExercises.includes(exerciseName)
          ? selectedExercises.filter((name) => name !== exerciseName)
          : [...selectedExercises, exerciseName];
        const list = element<HTMLElement>("#list");
        if (list) list.innerHTML = exerciseList();
        const addButton = element<HTMLButtonElement>(".btn[data-a=addw]");
        if (addButton) addButton.textContent = `Add to Workout (${selectedExercises.length})`;
      },
      filt: () =>
        showSheet(
          `<h2>Filter otot</h2>${["All", ...new Set(EXERCISES.map((exercise) => exercise[1]))]
            .map(
              (muscle) =>
                `<span class="chip ${muscle === exerciseFilter ? "a" : ""}" data-a="setf" data-p="${muscle}">${muscle}</span>`,
            )
            .join("")}`,
        ),
      setf: () => {
        const filter = activeActionElement?.dataset.p;
        if (!filter) return;
        exerciseFilter = filter;
        close();
        render();
      },
      addw: () => {
        if (!selectedExercises.length) return toast("Pilih latihan dulu");
        activeWorkout ??= { name: "New Workout", t0: Date.now(), ex: [] };
        selectedExercises.forEach((name) => activeWorkout?.ex.push({ n: name, sets: createExerciseSets() }));
        selectedExercises = [];
        back();
      },
      rmex: () => {
        const index = Number(activeActionElement?.dataset.p);
        if (!activeWorkout || !Number.isInteger(index) || index < 0 || index >= activeWorkout.ex.length) return;
        activeWorkout.ex.splice(index, 1);
        render();
      },
      saver: () =>
        showModal("Simpan Routine", [["Nama routine"]], (values) => {
          if (!values[0] || !activeWorkout?.ex.length) {
            toast("Isi nama");
            return false;
          }
          applicationState.routines[routineCategory].push({
            n: values[0],
            d: activeWorkout.ex.map((exercise) => exercise.n).join(", "),
            e: activeWorkout.ex.map((exercise) => exercise.n),
          });
          save();
          toast("Routine tersimpan");
        }),
      addset: () => {
        const index = Number(activeActionElement?.dataset.p);
        const exercise = activeWorkout?.ex[index];
        if (!exercise) return;
        exercise.sets.push({ kg: 0, r: 0, d: 0, p: 0 });
        render();
      },
      delset: () => {
        const [exerciseIndex, setIndex] = (activeActionElement?.dataset.p ?? "").split(",").map(Number);
        const sets = activeWorkout?.ex[exerciseIndex]?.sets;
        if (!sets || !Number.isInteger(setIndex) || setIndex < 0 || setIndex >= sets.length) return;
        sets.splice(setIndex, 1);
        render();
      },
      finish: () => {
        if (!activeWorkout) return;
        const allSets = activeWorkout.ex.flatMap((exercise) => exercise.sets);
        const completedSets = allSets.filter((set) => set.d).length;
        if (!activeWorkout.ex.length) return toast("Belum ada latihan");
        if (!completedSets) return toast("Centang minimal 1 set");
        const minutes = Math.max(1, Math.round((Date.now() - activeWorkout.t0) / 60000));
        const calories = completedSets * 25 + minutes * 4;
        applicationState.hist.push({
          name: activeWorkout.name,
          ex: activeWorkout.ex.map((exercise) => exercise.n),
          sets: completedSets,
          min: minutes,
          kcal: calories,
          day: getToday(),
        });
        applicationState.streak = Math.max(applicationState.streak, 1) + (applicationState.hist.length > 1 ? 1 : 0);
        applicationState.notes.push(`Latihan ${activeWorkout.name} selesai!`);
        save();
        const exerciseNames = activeWorkout.ex.map((exercise) => escapeHtml(exercise.n)).join(", ");
        activeWorkout = null;
        render();
        showSheet(
          `<div style="text-align:center"><div style="font-size:40px">✅</div><h2 style="font-size:16px">Latihan Selesai!</h2><p class="muted">${exerciseNames}</p><div class="grid" style="margin:12px 0"><div class="card"><b class="big">${completedSets}</b><br>Latihan</div><div class="card"><b class="big">${minutes}</b><br>mnt</div></div><p style="color:#5f5">${calories} kkal terbakar · 🔥 ${applicationState.streak} Hari Berturut</p><button class="btn" data-a="go" data-p="summary">Lihat Ringkasan Hari Ini</button><button class="btn o" data-a="tab" data-p="home">Tutup</button></div>`,
        );
      },
      clrn: () => {
        applicationState.notes = [];
        save();
        render();
      },
      logout: () => {
        applicationState.me = null;
        save();
        navigationHistory = [];
        go("login");
      },
      reset2: () => {
        clearState();
        window.location.reload();
      },
    };

    let activeActionElement: HTMLElement | null = null;
    const handleClick = (event: MouseEvent): void => {
      if (!(event.target instanceof Element)) return;
      const clickedElement = event.target;
      const actionElement = clickedElement.closest<HTMLElement>("[data-a]");
      if (!actionElement) {
        if (!clickedElement.closest(".menu")) element(".menu")?.remove();
        return;
      }
      element(".menu")?.remove();
      const action = actionElement.dataset.a;
      if (!action || !actions[action]) return;
      if (action === "rmex") event.stopPropagation();
      if (action === "menu") event.stopPropagation();
      activeActionElement = actionElement;
      actions[action]();
      activeActionElement = null;
    };

    const handleDocumentClick = (event: MouseEvent): void => {
      if (event.target instanceof Element && !event.target.closest(".menu")) element(".menu")?.remove();
    };

    const handleInput = (event: Event): void => {
      if (!(event.target instanceof HTMLInputElement)) return;
      const input = event.target;
      if (input.id === "sq") {
        searchQuery = input.value;
        const list = element<HTMLElement>("#list");
        if (list) list.innerHTML = exerciseList();
      }
      const indices = input.dataset.i;
      if (!indices || !activeWorkout) return;
      const [exerciseIndex, setIndex, property] = indices.split(",");
      const set = activeWorkout.ex[Number(exerciseIndex)]?.sets[Number(setIndex)];
      if (!set || (property !== "kg" && property !== "r" && property !== "d")) return;
      if (property === "d") set.d = input.checked ? 1 : 0;
      else set[property] = Number(input.value);
    };

    const handleOverlayClick = (event: MouseEvent): void => {
      if (event.target instanceof HTMLElement && event.target.id === "ov") close();
    };

    app.addEventListener("click", handleClick);
    document.addEventListener("click", handleDocumentClick);
    app.addEventListener("input", handleInput);
    element("#ov")?.addEventListener("click", handleOverlayClick);
    render();
    const splashTimer = window.setTimeout(() => {
      if (currentScreen !== "splash") return;
      navigationHistory = [];
      currentScreen = applicationState.me ? "home" : applicationState.seen ? "login" : "onb";
      render();
    }, 1400);

    return () => {
      app.removeEventListener("click", handleClick);
      document.removeEventListener("click", handleDocumentClick);
      app.removeEventListener("input", handleInput);
      element("#ov")?.removeEventListener("click", handleOverlayClick);
      window.clearTimeout(splashTimer);
      if (workoutClockInterval !== undefined) window.clearInterval(workoutClockInterval);
      if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    };
  }, []);

  return (
    <main id="app" className="fitapp" ref={appRef}>
      <div id="v" />
      <div id="nav" />
      <div id="ov" />
      <div id="toast" />
    </main>
  );
}
