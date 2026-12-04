const {
    CALORIE_GOAL,
    createExerciseSets,
    EXERCISES,
    getExerciseMetadata
} = window.FitAppData;
const {
    loadState: readAppState,
    saveState: persistAppState
} = window.FitAppStorage;
const {views: V, setContext: setViewContext} = window.FitAppViews;

const $ = selector => document.querySelector(selector);
let applicationState = readAppState();
const save = () => persistAppState(applicationState);
let currentScreen = 'splash',
    navigationHistory = [],
    activeWorkout = null,
    onboardingStep = 0,
    searchQuery = '',
    exerciseFilter = 'All',
    routineCategory = 'strength',
    selectedExercises = [],
    modalCallback = null,
    workoutClockInterval = null;
const getToday = () => new Date().toDateString();
const caloriesConsumed = () => applicationState
        .food
        .reduce((a, f) => a + f.k, 0),
    caloriesBurned = () => applicationState
        .hist
        .filter(h => h.day == getToday())
        .reduce((a, h) => a + h.kcal, 0),
    remainingCalories = () => CALORIE_GOAL - caloriesConsumed() + caloriesBurned();
const formatNumber = n => n.toLocaleString('id-ID');
function toast(t) {
    const e = $('#toast');
    e.textContent = t;
    e.className = 'on';
    clearTimeout(toast.t);
    toast.t = setTimeout(() => e.className = '', 2200)
}
function go(s, back) {
    if (!back && currentScreen != 'splash') 
        navigationHistory.push(currentScreen);
    currentScreen = s;
    $('#ov').className = '';
    render()
}
function bk() {
    currentScreen = navigationHistory.pop() || 'home';
    render()
}
function sheet(h) {
    $('#ov').innerHTML = '<div class="sheet">' + h + '</div>';
    $('#ov').className = 'on'
}
const close = () => $('#ov').className = '';
function modal(t, fields, cb) {
    modalCallback = cb;
    sheet(
        `<h2>${t}</h2>` + fields.map((f, i) => `<input id="m${i}" placeholder="${f[0]}" type="${f[1] || 'text'}">`).join('') +
        `<button class="btn" data-a="mok">OK</button><button class="btn o" data-a="close">Batal</button>`
    )
}
let genericPageTitle = '';
const clk = () => {
    if (!activeWorkout) 
        return '';
    const s = Math.floor((Date.now() - activeWorkout.t0) / 1000);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(
        2,
        '0'
    )
};
function plist() {
    return EXERCISES
        .filter(
            e => (exerciseFilter == 'All' || e[1] == exerciseFilter) && e[0].toLowerCase().includes(searchQuery.toLowerCase())
        )
        .map(
            e => `<div class="item ${selectedExercises.includes(e[0])
                ? 'sel'
                : ''}" data-a="tp" data-p="${e[0]}">${e[0]}<small>${e[1]}</small></div>`
        )
        .join('') || '<p class="muted">Tidak ditemukan.</p>'
}
const MAIN = [
    'home',
    'activity',
    'nutrition',
    'profile',
    'workout',
    'routines'
];
function render() {
    setViewContext({
        applicationState,
        activeWorkout,
        onboardingStep,
        searchQuery,
        exerciseFilter,
        routineCategory,
        selectedExercises,
        genericPageTitle,
        getExerciseMetadata,
        caloriesConsumed,
        caloriesBurned,
        remainingCalories,
        formatNumber,
        clock: clk,
        exerciseList: plist
    });
    $('#v').className = ['splash', 'onb', 'login', 'signup', 'forgot'].includes(
        currentScreen
    )
        ? 'np'
        : '';
    $('#v').innerHTML = V[currentScreen]();
    $('#v').scrollTop = 0;
    $('#nav').className = MAIN.includes(currentScreen)
        ? 'on'
        : '';
    const t = currentScreen == 'workout' || currentScreen == 'routines'
        ? 'home'
        : currentScreen;
    $('#nav').innerHTML = [
        [
            'home', '⌂', 'Home'
        ],
        [
            'activity', '📈', 'Activity'
        ],
        [
            'plus', '＋', ''
        ],
        [
            'nutrition', '🗒', 'Nutrition'
        ],
        [
            'profile', '👤', 'Profile'
        ]
    ]
        .map(
            b => b[0] == 'plus'
                ? `<button class="plus" data-a="drawer">＋</button>`
                : `<button class="${t == b[0]
                    ? 'a'
                    : ''}" data-a="tab" data-p="${b[0]}"><b>${b[1]}</b>${b[2]}</button>`
        )
        .join('');
    clearInterval(workoutClockInterval);
    if (activeWorkout) 
        workoutClockInterval = setInterval(() => {
            const c = $('#clk');
            if (c) 
                c.textContent = clk()
        }, 1000)
        }
function startWorkout(name, exs) {
    activeWorkout = {
        name,
        t0: Date.now(),
        ex: exs.map(n => ({
            n,
            sets: createExerciseSets()
        }))
    };
}
document.addEventListener('click', e => {
    const el = e
        .target
        .closest('[data-a]');
    if (!el) {
        if (!e.target.closest('.menu')) 
            document
                    .querySelector('.menu')
                    ?.remove();
        return
    }
    const a = el.dataset.a,
        p = el.dataset.p;
    document
            .querySelector('.menu')
            ?.remove();
    const em = () => ($('#em') || {})
                .value
                ?.trim()
                .toLowerCase(),
        pw = () => $('#pw').value,
        ok = x => /^\S+@\S+\.\S+$/.test(x);
    const A = {
        go: () => go(p),
        bk,
        close,
        tab: () => {
            navigationHistory = [];
            currentScreen = p;
            render()
        },
        mok: () => {
            const v = [0, 1, 2].map(
                i => $('#m' + i)
                    ?.value
            );
            if (modalCallback(v) !== false) 
                close()
        },
        obnext: () => {
            if (onboardingStep < 2) {
                onboardingStep++;
                render()
            } else 
                A.obend()
        },
        obend: () => {
            applicationState.seen = 1;
            save();
            go('login')
        },
        login: () => {
            const u = applicationState
                .users
                .find(u => u.e == em() && u.p == pw());
            if (!ok(em())) 
                return toast('Email tidak valid');
            if (!u) 
                return toast('Email/password salah. Daftar dulu?');
            applicationState.me = u.e;
            save();
            navigationHistory = [];
            currentScreen = 'home';
            render()
        },
        signup: () => {
            if (!ok(em())) 
                return toast('Email tidak valid');
            if (pw().length < 6) 
                return toast('Password min 6 karakter');
            if (pw() != $('#pw2').value) 
                return toast('Password tidak sama');
            if (applicationState.users.some(u => u.e == em())) 
                return toast('Email sudah terdaftar');
            applicationState
                .users
                .push({e: em(), p: pw()});
            applicationState.me = em();
            applicationState
                .notes
                .push('Selamat datang di FitApp!');
            save();
            navigationHistory = [];
            currentScreen = 'home';
            render()
        },
        social: () => {
            applicationState.me = p.toLowerCase() + '.user@mail.com';
            save();
            navigationHistory = [];
            currentScreen = 'home';
            render();
            toast('Masuk dengan ' + p)
        },
        reset: () => {
            if (!ok(em())) 
                return toast('Email tidak valid');
            toast('Link reset dikirim ke ' + em());
            setTimeout(bk, 1200)
        },
        menu: () => {
            const m = document.createElement('div');
            m.className = 'menu';
            m.innerHTML = [
                [
                    'Recipes', 'generic'
                ],
                [
                    'Workouts', 'workout'
                ],
                [
                    'Goals', 'activity'
                ],
                [
                    'Learn', 'generic'
                ],
                [
                    'Community', 'community'
                ],
                [
                    'Friends', 'generic'
                ],
                [
                    'Setting', 'profile'
                ]
            ]
                .map(x => `<div data-a="mn" data-p="${x[1]}" data-g="${x[0]}">${x[0]}</div>`)
                .join('');
            $('#app').append(m);
            e.stopPropagation()
        },
        mn: () => {
            genericPageTitle = el.dataset.g;
            go(p)
        },
        drawer: () => sheet(
            `<div class="grid"><button class="tile" data-a="food"><b>🍽</b>Log Food</button><button class="tile" data-a="go" data-p="workout"><b>🏋</b>Workout</button><button class="tile" data-a="weight"><b>⚖</b>Weight</button><button class="tile" data-a="water"><b>💧</b>Water</button></div>`
        ),
        food: () => modal('Log Food', [
            ['Nama makanan'],
            [
                'Kalori (kkal)', 'number'
            ]
        ], v => {
            if (!v[0] || !(+v[1] > 0)) {
                toast('Isi nama & kalori');
                return false
            }
            applicationState
                .food
                .push({
                    n: v[0],
                    k: +v[1]
                });
            save();
            toast('Makanan dicatat');
            render()
        }),
        delf: () => {
            applicationState
                .food
                .splice(+p, 1);
            save();
            render()
        },
        water: () => {
            applicationState.water += 250;
            save();
            close();
            toast('Air total ' + applicationState.water + ' ml');
            render()
        },
        weight: () => modal('Weight (kg)', [
            ['Berat badan', 'number']
        ], v => {
            if (!(+v[0] > 0)) {
                toast('Isi berat valid');
                return false
            }
            applicationState.weight = +v[0];
            save();
            toast('Berat disimpan');
            render()
        }),
        routineCategory: () => {
            routineCategory = p;
            go('routines')
        },
        delr: () => {
            applicationState
                .routines[routineCategory]
                .splice(+p, 1);
            save();
            render()
        },
        startr: () => {
            const r = applicationState.routines[routineCategory][+p];
            startWorkout(r.n, r.e);
            go('detail')
        },
        newW: () => {
            startWorkout('New Workout', []);
            activeWorkout.ex = [];
            go('newW'.toLowerCase())
        },
        explore: () => {
            selectedExercises = [];
            activeWorkout = activeWorkout || {
                name: 'New Workout',
                t0: Date.now(),
                ex: []
            };
            go('pick')
        },
        tp: () => {
            selectedExercises = selectedExercises.includes(p)
                ? selectedExercises.filter(x => x != p)
                : [
                    ...selectedExercises,
                    p
                ];
            $('#list').innerHTML = plist();
            $('.btn[data-a=addw]').textContent = `Add to Workout (${selectedExercises.length})`
        },
        filt: () => sheet('<h2>Filter otot</h2>' + [
            'All', ...new Set(EXERCISES.map(e => e[1]))
        ].map(
            m => `<span class="chip ${m == exerciseFilter
                ? 'a'
                : ''}" data-a="setf" data-p="${m}">${m}</span>`
        ).join('')),
        setf: () => {
            exerciseFilter = p;
            close();
            render()
        },
        addw: () => {
            if (!selectedExercises.length) 
                return toast('Pilih latihan dulu');
            activeWorkout = activeWorkout || {
                name: 'New Workout',
                t0: Date.now(),
                ex: []
            };
            selectedExercises.forEach(n => activeWorkout.ex.push({
                n,
                sets: createExerciseSets()
            }));
            selectedExercises = [];
            bk()
        },
        rmex: () => {
            e.stopPropagation();
            activeWorkout
                .ex
                .splice(+p, 1);
            render()
        },
        saver: () => modal('Simpan Routine', [
            ['Nama routine']
        ], v => {
            if (!v[0] || !activeWorkout.ex.length) {
                toast('Isi nama');
                return false
            }
            applicationState
                .routines[routineCategory]
                .push({
                    n: v[0],
                    d: activeWorkout
                        .ex
                        .map(x => x.n)
                        .join(', '),
                    e: activeWorkout
                        .ex
                        .map(x => x.n)
                });
            save();
            toast('Routine tersimpan')
        }),
        addset: () => {
            activeWorkout
                .ex[+p]
                .sets
                .push({kg: 0, r: 0, d: 0, p: 0});
            render()
        },
        delset: () => {
            const [i, j] = p.split(',');
            activeWorkout
                .ex[i]
                .sets
                .splice(j, 1);
            render()
        },
        finish: () => {
            const ss = activeWorkout
                    .ex
                    .flatMap(x => x.sets),
                dn = ss
                    .filter(s => s.d)
                    .length;
            if (!activeWorkout.ex.length) 
                return toast('Belum ada latihan');
            if (!dn) 
                return toast('Centang minimal 1 set');
            const min = Math.max(1, Math.round((Date.now() - activeWorkout.t0) / 60000));
            const kcal = dn * 25 + min * 4;
            applicationState
                .hist
                .push({
                    name: activeWorkout.name,
                    ex: activeWorkout
                        .ex
                        .map(x => x.n),
                    sets: dn,
                    min,
                    kcal,
                    day: getToday()
                });
            applicationState.streak = Math.max(applicationState.streak, 1) + (
                applicationState.hist.length > 1
                    ? 1
                    : 0
            );
            applicationState
                .notes
                .push('Latihan ' + activeWorkout.name + ' selesai!');
            save();
            const nm = activeWorkout
                .ex
                .map(x => x.n)
                .join(', ');
            activeWorkout = null;
            render();
            sheet(
                `<div style="text-align:center"><div style="font-size:40px">✅</div><h2 style="font-size:16px">Latihan Selesai!</h2><p class="muted">${nm}</p><div class="grid" style="margin:12px 0"><div class="card"><b class="big">${dn}</b><br>Latihan</div><div class="card"><b class="big">${min}</b><br>mnt</div></div><p style="color:#5f5">${kcal} kkal terbakar · 🔥 ${applicationState.streak} Hari Berturut</p><button class="btn" data-a="go" data-p="summary">Lihat Ringkasan Hari Ini</button><button class="btn o" data-a="tab" data-p="home">Tutup</button></div>`
            )
        },
        clrn: () => {
            applicationState.notes = [];
            save();
            render()
        },
        logout: () => {
            applicationState.me = null;
            save();
            navigationHistory = [];
            go('login')
        },
        reset2: () => {
            localStorage.removeItem('fit');
            location.reload()
        }
    };
    A[a] && A[a]()
});
document.addEventListener('input', e => {
    if (e.target.id == 'sq') {
        searchQuery = e.target.value;
        $('#list').innerHTML = plist()
    }
    const i = e.target.dataset.i;
    if (i) {
        const [x, y, k] = i.split(',');
        const s = activeWorkout
            .ex[x]
            .sets[y];
        s[k] = k == 'd'
            ? e.target.checked
                ? 1
                : 0
            : +e.target.value;
    }
});
$('#ov').addEventListener('click', e => {
    if (e.target.id == 'ov') 
        close()
});
render();
setTimeout(() => {
    if (currentScreen == 'splash') {
        navigationHistory = [];
        currentScreen = applicationState.me
            ? 'home'
            : applicationState.seen
                ? 'login'
                : 'onb';
        render()
    }
}, 1400);
