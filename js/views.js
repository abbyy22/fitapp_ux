window.FitAppViews = (() => {
    const {CALORIE_GOAL} = window.FitAppData;
    let context = {};

    const ring = (p, sz) => {
        const r = 44,
            c = 2 * Math.PI * r;
        return `<svg width="${sz}" height="${sz}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="none" stroke="#5a3a0e" stroke-width="9"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="#ff8c00" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (
            1 - Math.max(0, Math.min(1, p))
        )}"/></svg>`
    };
    const hdr = () => `<div class="top"><div class="logo">🤸</div><div><button class="ic ${context.applicationState.notes.length
        ? 'dot'
        : ''}" data-a="go" data-p="notif">🔔</button><button class="ic" data-a="menu">☰</button></div></div>`;
    const back = t => `<div class="top"><button class="ic" data-a="bk">‹</button><h1 class="h" style="font-size:15px">${t}</h1><span style="width:20px"></span></div>`;
    const field = (id, ph, t) => `<input id="${id}" type="${t || 'text'}" placeholder="${ph}">`;
    const V = {
        splash: () => `<div style="height:80vh;display:grid;place-items:center"><div class="logo" style="width:110px;height:110px;font-size:50px">🤸</div></div>`,
        onb: () => {
            const D = [
                [
                    '🏃', 'Aktivitas', 'GPS AKTIF. DATA AKURAT.', 'SEJAK LANGKAH PERTAMA.', 'Pantau aktivitas lari, bersepeda, dan gym secara langsung.'
                ],
                [
                    '📋', 'Nutrisi', 'CATAT MAKAN.', 'SELESAI DALAM 45 DETIK.', 'Scan barcode atau cari makanan lokal favoritmu. Kalori terhitung otomatis.'
                ],
                [
                    '📊', 'Progress', 'DATA KAMU.', 'INSIGHT YANG BERBICARA.', 'Grafik mingguan dan ringkasan otomatis bahasa Indonesia.'
                ]
            ][context.onboardingStep];
            return `<div class="ob"><div class="card"><div class="ill">${D[0]}</div><span class="tag" style="align-self:flex-start">${D[1]}</span><p class="h" style="color:#fff;margin:10px 0 2px;font-size:13px">${D[2]}</p><p class="h" style="font-size:13px">${D[3]}</p><p class="muted" style="margin-top:10px">${D[4]}</p></div>
    <div class="row" style="margin-top:30px"><button class="btn o" style="width:80px;margin:0;border-radius:20px" data-a="obend">SKIP</button><div class="pg">${ [0, 1, 2]
                .map(
                    i => `<i class="${i == context.onboardingStep
                        ? 'a'
                        : ''}"></i>`
                )
                .join('')}</div><button class="dots" style="width:36px;height:36px" data-a="obnext">▶</button></div></div>`
        },
        login: () => `<div class="auth"><div class="logo">🤸</div><div class="card"><h1>Welcome Back</h1><p class="muted">Satu langkah lebih dekat menuju target kebugaranmu</p>${field(
            'em',
            'Enter your gmail',
            'email'
        )}${field('pw', 'Password', 'password')}<button class="btn" data-a="login">Login</button><p class="muted" style="margin:10px 0;text-align:left">Doesn't have an account? <b data-a="go" data-p="signup" style="cursor:pointer;color:#ddd">Register</b> · <b data-a="go" data-p="forgot" style="cursor:pointer;color:#ddd">Forgot?</b></p><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Google">G Log in with Google</button><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Apple"> Log in with Apple</button></div></div>`,
        signup: () => `<div class="auth"><div class="logo">🤸</div><div class="card"><h1>Get Started</h1><p class="muted">Satu langkah awal menuju target berat badan dan kebugaran ideal.</p>${field(
            'em',
            'Enter your gmail',
            'email'
        )}${field('pw', 'Password', 'password')}${field(
            'pw2',
            'Confirm Password',
            'password'
        )}<button class="btn" data-a="signup">Sign Up</button><p class="muted" style="margin:10px 0;text-align:left">Already have an account? <b data-a="go" data-p="login" style="cursor:pointer;color:#ddd">Login</b></p><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Google">G Sign Up with Google</button><button class="btn o" style="color:#ddd;border-color:#888" data-a="social" data-p="Apple"> Sign Up with Apple</button></div></div>`,
        forgot: () => `<button class="ic" data-a="bk" style="background:var(--o);color:#111;border-radius:50%;width:30px;height:30px">‹</button><div class="auth" style="padding-top:20px"><div class="logo">🤸</div><div class="card"><h1>Forgot Password</h1><p class="muted">Fill this form with your email, and we will send you link to change your password</p>${field(
            'em',
            'Enter your gmail',
            'email'
        )}<button class="btn" data-a="reset">Reset Password</button></div></div>`,
        home: () => {
            const l = context.applicationState.hist[context.applicationState.hist.length - 1];
            return hdr() +
                    `<div class="card"><h2>Calories</h2><div class="row"><div class="ring">${ring(
                1 - context.remainingCalories() / CALORIE_GOAL,
                110
            )}<div>${context.formatNumber(context.remainingCalories())}<span class="muted" style="font-family:Inter">Remaining</span></div></div><div><p class="muted">Base Goal</p><p class="big">${context.formatNumber(
                CALORIE_GOAL
            )}</p><p class="muted">Food</p><p class="big">${context.formatNumber(context.caloriesConsumed())}</p><p class="muted">Excercise</p><p class="big">${context.formatNumber(
                context.caloriesBurned()
            )}</p></div></div></div>
    <div class="card"><h2>Latihan Sebelumnya</h2>${l
                ? `<p style="color:var(--o);margin-bottom:6px">${l
                    .name}</p>${l
                    .ex
                    .map(e => `<div class="row" style="margin:4px 0"><span>• ${e}</span></div>`)
                    .join('')}<p class="muted">${l
                    .min} mnt · ${l
                    .kcal} kkal</p>`
                : `<p style="color:var(--o)">Cardio</p><div class="row"><span>• Warm up</span><span>1 menit</span></div><div class="row"><span>• Walk</span><span>200m</span></div><div class="row"><span>• Run</span><span>25km</span></div>`}</div>
    <div class="card"><h2>Discover</h2><div class="grid"><button class="tile" data-a="go" data-p="nutrition"><b>🍽</b>Nutrition</button><button class="tile" data-a="go" data-p="community"><b>👥</b>Community</button></div></div>`
        },
        workout: () => hdr() + (
            context.activeWorkout
                ? `<div style="background:var(--o);color:#111;border-radius:10px;padding:14px;margin-bottom:14px;cursor:pointer" data-a="go" data-p="detail"><p style="font-size:9px;font-weight:600">ACTIVE WORKOUT</p><div class="row"><span class="h" style="color:#111;font-size:16px">${context.activeWorkout.name}</span><span class="h" style="color:#111" id="clk">${context.clock()}</span></div><p style="font-size:10px">${context.activeWorkout.ex.map(
                    e => e.n
                ).join(' • ')}</p></div>`
                : ''
        ) +
                `<div class="card"><h2>Categories</h2><div class="grid"><button class="tile" data-a="routineCategory" data-p="cardio"><b>🏃</b>Cardio<br><small class="muted">Fat loss, gain energy</small></button><button class="tile" data-a="routineCategory" data-p="strength"><b>🏋</b>Strength<br><small class="muted">Gain muscle, more weight</small></button></div></div><div class="card"><h2>Last Exercise</h2>${context.applicationState
            .hist
            .slice(-3)
            .reverse()
            .map(
                h => `<div class="item"><b>${h.name.toUpperCase()}</b><small>${h.min} mnt · ${h.kcal} kkal · ${h.sets} set</small></div>`
            )
            .join('') || '<p class="muted">Belum ada latihan.</p>'}</div>`,
        routines: () => hdr() +
                `<h1 class="h" style="margin-bottom:10px">${context.routineCategory}</h1><div class="card"><div class="row"><h2>My Routine</h2><span class="tag">${context.applicationState
            .routines[context.routineCategory]
            .length} Routine</span></div>${context.applicationState
            .routines[context.routineCategory]
            .map(
                (r, i) => `<div class="item" style="cursor:default"><div class="row"><b style="color:#fff">${r.n.toUpperCase()}</b><button class="dots" data-a="delr" data-p="${i}">−</button></div><small>60min</small><small>${r.d}</small><button class="btn" data-a="startr" data-p="${i}">Start Routine</button></div>`
            )
            .join('')}<div class="row"><button class="btn" data-a="newW">＋ New Workout</button><button class="btn o" data-a="explore">Explore</button></div></div>`,
        neww: () => back(context.routineCategory) + (
            context.activeWorkout && context.activeWorkout.ex.length
                ? context.activeWorkout.ex.map(
                    (e, i) => `<div class="item" data-a="go" data-p="detail"><div class="row"><span>${e.n}<small>${context.getExerciseMetadata(e.n)[1]}</small></span><button class="dots" data-a="rmex" data-p="${i}">−</button></div></div>`
                ).join('') +
                        `<button class="btn" data-a="go" data-p="pick">＋ Add Exercise</button><button class="btn o" data-a="saver">Save Work Out as Routine</button><button class="btn" data-a="go" data-p="detail" style="margin-top:20px">Mulai Latihan</button>`
                : `<div class="card" style="text-align:center;padding:30px"><div style="font-size:30px">🏋</div><h2 style="font-size:17px;margin:8px 0">Get Started</h2><p>Add an excercise to start your workout</p></div><button class="btn" data-a="go" data-p="pick">＋ Add Exercise</button>`
        ),
        pick: () => back('New Exercise') +
                `<div class="row"><input id="sq" placeholder="🔍 Search" value="${context.searchQuery}" style="margin:0"><button class="dots" style="width:40px;height:38px;border-radius:8px" data-a="filt">⛃</button></div><div id="list" style="margin-top:14px">${context.exerciseList()}</div><button class="btn" data-a="addw" style="position:sticky;bottom:0">Add to Workout (${context.selectedExercises.length})</button>`,
        detail: () => back(
            context.activeWorkout
                ? context.activeWorkout.name
                : ''
        ) + (
            context.activeWorkout
                ? context.activeWorkout.ex.map(
                    (e, i) => `<div class="card"><div class="row"><div><b style="color:var(--o)">${e.n}</b><small class="muted" style="display:block">${context.getExerciseMetadata(e.n)[1]}</small></div><button class="dots" data-a="rmex" data-p="${i}">−</button></div><table><tr class="muted"><th></th><th>Set</th><th>Previous</th><th>Kg</th><th>Reps</th><th>✓</th></tr>${e.sets.map(
                            (s, j) => `<tr><td data-a="delset" data-p="${i},${j}" style="cursor:pointer">🗑</td><td>${j +
                            1}</td><td>${s.p}</td><td><input data-i="${i},${j},kg" value="${s.kg}" type="number"></td><td><input data-i="${i},${j},r" value="${s.r}" type="number"></td><td><input type="checkbox" data-i="${i},${j},d" ${s.d
                                ? 'checked'
                                : ''} style="width:16px;margin:0"></td></tr>`
                        ).join('')}</table><button class="btn" data-a="addset" data-p="${i}">Add Set</button></div>`
                ).join('') +
                        `<button class="btn o" data-a="go" data-p="pick">＋ Add Exercise</button><button class="btn" data-a="finish">Finish</button>`
                : ''
        ),
        summary: () => {
            return back('Ringkasan Hari Ini') +
                    `<h2 style="font-size:16px">Kalori Terbakar vs Asupan</h2><div class="grid"><div class="card"><p class="big" style="font-size:26px;color:var(--o)">${context.caloriesBurned()}</p><p class="muted">kkal terbakar</p></div><div class="card"><p class="big" style="font-size:26px">${context.formatNumber(
                context.caloriesConsumed()
            )}</p><p class="muted">kkal asupan dari ${context.applicationState.food.length} makanan</p></div></div><div class="card"><h2>Sisa kalori hari ini</h2><p class="big" style="font-size:14px">${context.formatNumber(
                context.remainingCalories()
            )} kkal dari target ${context.formatNumber(CALORIE_GOAL)}</p><div class="bar"><i style="width:${Math.min(
                100,
                context.caloriesConsumed() / CALORIE_GOAL * 100
            )}%"></i></div></div><button class="btn" data-a="go" data-p="home">Kembali ke Home</button>`
        },
        activity: () => {
            const n = context.applicationState.hist.length,
                d = n
                    ? Math.round(context.applicationState.hist.reduce((a, h) => a + h.min, 0) / n)
                    : 0,
                k = context.applicationState
                    .hist
                    .reduce((a, h) => a + h.kcal, 0);
            const tr = (a, b) => `<span class="tag" style="background:#1e5a2e;color:#7f7">${b >= a
                ? '+'
                : ''}${a
                    ? Math.round((b - a) / a * 100)
                    : 0}%</span>`;
            return hdr() +
                    `<div class="card"><h2>Minggu ini vs minggu lalu</h2><table><tr class="muted"><th></th><th>Lalu</th><th>Ini</th><th>Tren</th></tr><tr><td>Sesi</td><td>2</td><td style="color:var(--o)">${n}</td><td>${tr(
                2,
                n
            )}</td></tr><tr><td>Durasi</td><td>30</td><td style="color:var(--o)">${d} mnt</td><td>${tr(
                30,
                d
            )}</td></tr><tr><td>Kalori</td><td>800</td><td style="color:var(--o)">${k}</td><td>${tr(
                800,
                k
            )}</td></tr></table></div><div class="card"><h2>Target Mingguan</h2><p class="big" style="color:var(--o)">${Math.min(
                n,
                5
            )} / 5 sesi</p><div class="bar"><i style="width:${Math.min(100, n / 5 * 100)}%"></i></div></div><button class="btn" data-a="go" data-p="workout">Mulai Workout</button><button class="btn o" data-a="go" data-p="summary">Lihat Ringkasan Hari Ini</button>`
        },
        nutrition: () => hdr() +
                `<div class="card"><h2>Nutrisi Hari Ini</h2><p class="big">${context.formatNumber(context.caloriesConsumed())} <span class="muted">kkal · Air ${context.applicationState
            .water} ml · Berat ${context.applicationState
            .weight} kg</span></p></div><div class="card"><div class="row"><h2>Makanan</h2><button class="dots" data-a="food">＋</button></div>${context.applicationState
            .food
            .map(
                (f, i) => `<div class="row" style="margin:8px 0"><span>${f.n}</span><span>${f.k} kkal <button class="dots" data-a="delf" data-p="${i}">×</button></span></div>`
            )
            .join('') || '<p class="muted">Belum ada makanan.</p>'}</div><div class="grid"><button class="tile" data-a="water"><b>💧</b>+250 ml</button><button class="tile" data-a="weight"><b>⚖</b>Weight</button></div>`,
        profile: () => {
            const lv = Math.floor(context.applicationState.streak / 3) + 1;
            return hdr() + `<div class="card"><b>${context.applicationState.me || 'Guest'}</b><p class="muted">Workout total ${context.applicationState.hist.length}</p></div><div class="card" style="text-align:center"><h2>Avatar kamu</h2><div style="font-size:60px">🔥</div><p class="h" style="font-size:12px">Level ${lv} • Si Bara Semangat</p><div class="bar"><i style="width:${ (
                context.applicationState.streak % 3
            ) / 3 * 100}%"></i></div><p class="muted">Streak ${context.applicationState.streak} hari</p></div><button class="btn o" data-a="logout">Logout</button><button class="btn o" data-a="reset2">Reset Data</button>`
        },
        notif: () => back('Notification') +
                `<div class="card" style="min-height:300px;display:grid;place-content:center;text-align:center">${context.applicationState.notes.length
            ? context.applicationState
                .notes
                .map(n => `<p style="margin:6px">${n}</p>`)
                .join('') +
                        `<button class="btn" data-a="clrn">Hapus</button>`
            : `<div style="font-size:28px">🔔</div><b style="color:var(--o)">No recent notifications</b><p class="muted">We'll notify you when you have new activity or reminder</p>`}</div>`,
        community: () => back('Community') +
                `<div class="card muted" style="text-align:center">Belum ada postingan komunitas.</div>`,
        generic: () => back(context.genericPageTitle) +
                `<div class="card muted" style="text-align:center">Halaman ${context.genericPageTitle} segera hadir.</div>`
    };

    return {
        views: V,
        setContext: nextContext => { context = nextContext; }
    };
})();