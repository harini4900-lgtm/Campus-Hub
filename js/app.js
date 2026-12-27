// CHECK STUDENT LOGIN

async function checkUser() {

    const { data: { session }, error } =
        await window.classhubSupabase.auth.getSession();

    if (error || !session) {
        window.location.href = "login.html";
        return;
    }

    console.log("Logged in as:", session.user.email);
}


let page = location.hash.slice(1) ||
           document.body.dataset.page ||
           "dashboard";

const isSub = location.pathname.includes("/pages/");
const prefix = isSub ? "../" : "";
applySavedTheme();
const $ = (s, root=document) => root.querySelector(s);
function applySavedTheme(){document.documentElement.dataset.theme=localStorage.getItem("ch_theme")||"lavender";}
function getProfile(){try{return JSON.parse(localStorage.getItem("ch_profile"))||{};}catch{return {};}}
const read = (key, fallback=[]) => { try { return JSON.parse(localStorage.getItem("ch_"+key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => localStorage.setItem("ch_"+key, JSON.stringify(value));
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nav = [
 ["dashboard","⌂","Dashboard","index.html"],
 ["subjects","▤","My Subjects","pages/subjects.html"],
 ["timetable","▦","My Timetable","pages/timetable.html"],
 ["tasks","✓","My Tasks","pages/tasks.html"],
 ["deadlines","◷","Deadlines","pages/deadlines.html"],
 ["groups","♧","My Groups","pages/groups.html"],
 ["shared-notes","▣","Shared Notes","pages/shared-notes.html"],
 ["achievements","★","Achievements","pages/achievements.html"],
 ["settings","⚙","Settings","pages/settings.html"]
];


function shell(content) {
    const app = $("#app");

    // Create the main layout only once
    if (!document.querySelector(".app-shell")) {
        app.addEventListener("click", function(e) {
    const link = e.target.closest(".nav-link");

    if (!link) return;

    e.preventDefault();

    const newPage = link.getAttribute("href").split("#")[1];

    if (!newPage) return;

    page = newPage;

    history.pushState(
        { page: newPage },
        "",
        `${prefix}index.html#${newPage}`
    );

    render();
});

window.addEventListener("popstate", function() {
    page = location.hash.slice(1) || "dashboard";
    render();
});
        const links = nav.map(([id, ico, label, url]) =>
            `<a class="nav-link ${page === id ? "active" : ""}" href="${prefix}index.html#${id}">
                <span class="nav-icon">${ico}</span>${label}
            </a>`
        ).join("");

        app.innerHTML = `
            <div class="app-shell">
                <aside class="sidebar">
                    <div class="brand" height="50">
                        <img src="icon.png" width="50"> Campus Hub
                    </div>
                    <h4 style="color:grey">Your campus life, organized.</h4>
                    <div class="nav-label">WORKSPACE</div>
                    <nav>${links}</nav>
                    <div class="sidebar-bottom">
                        ✨ Small steps create big achievements.<br>
                        <b>Keep learning, keep growing!</b>
                    </div>
                </aside>

                <main class="main">
                    <header class="topbar">
                        <div class="breadcrumb">
                            Workspace / <b id="page-breadcrumb"></b>
                        </div>
                        <div class="top-actions">
                            <button id="logout-btn" class="btn secondary">
                                Logout
                            </button>
                            <input class="search" id="global-search"
                                placeholder="Search this page...">
                            <div class="avatar" id="avatar">S</div>
                        </div>
                    </header>

                    <div id="page-content"></div>
                </main>
            </div>
        `;

        // Logout
        $("#logout-btn").addEventListener("click", async () => {
            const { error } =
                await window.classhubSupabase.auth.signOut();

            if (error) {
                alert(error.message);
                return;
            }

            window.location.replace(prefix + "login.html");
        });

        // Search
        $("#global-search").addEventListener("input", e => {
            const q = e.target.value.toLowerCase();

            document.querySelectorAll(
                ".item-card,.subject-tile,.task-row"
            ).forEach(el => {
                el.classList.toggle(
                    "hidden",
                    !el.textContent.toLowerCase().includes(q)
                );
            });
        });
    }

    // Update only the page content
    $("#page-breadcrumb").textContent =
        nav.find(x => x[0] === page)?.[2] || "Dashboard";

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        `.nav-link[href="${prefix}${nav.find(x => x[0] === page)?.[3]}"]`
    );

    if (activeLink) activeLink.classList.add("active");

    $("#page-content").innerHTML = content;
}


function heading(title,sub,button=""){return `<div class="page-heading"><div><h1>${title}</h1><p class="subtitle">${sub}</p></div>${button}</div>`}
function btn(label,action="open-form",cls="btn"){return `<button class="${cls}" data-action="${action}">${label}</button>`}
function form(fields){return `<section class="card form-card hidden" id="entry-form"><form id="data-form"><div class="form-grid">${fields}</div><div class="form-actions"><button type="button" class="btn secondary" data-action="cancel-form">Cancel</button><button class="btn" type="submit">Save</button></div></form></section>`}
function input(label,name,placeholder="",type="text",full=false){return `<div class="${full?"full":""}"><label class="field-label">${label}</label><input class="field" name="${name}" type="${type}" placeholder="${placeholder}" ${["text","date","time","number"].includes(type)?"":" "} required></div>`}
function select(label,name,opts,full=false){return `<div class="${full?"full":""}"><label class="field-label">${label}</label><select class="field" name="${name}">${opts.map(o=>`<option>${o}</option>`).join("")}</select></div>`}
function listItems(items,kind,empty="Nothing here yet. Add your first item!"){
 if(!items.length)return `<div class="card empty">${empty}</div>`;
 return `<div class="list">${items.map((x,i)=>`<div class="item-card"><div class="item-main"><strong>${esc(x.title||x.name||x.subject||"Untitled")}</strong><p>${esc(x.detail||[x.subject,x.date,x.time,x.priority].filter(Boolean).join(" · "))}</p></div><div class="item-actions">${kind==="tasks"?`<button class="icon-btn" data-action="toggle" data-id="${x.id}">${x.done?"Undo":"Complete"}</button>`:""}<button class="icon-btn" data-action="edit" data-kind="${kind}" data-id="${x.id}">Edit</button><button class="icon-btn delete" data-action="delete" data-kind="${kind}" data-id="${x.id}">Delete</button></div></div>`).join("")}</div>`;
}
function getData(kind){return read(kind,[])}
function addPage(title,sub,kind,fields,extra=""){
 const data=getData(kind);
 shell(heading(title,sub,btn("+ Add New","open-form"))+form(fields)+extra+listItems(data,kind));
 bindCrud(kind);
}

function bindCrud(kind) {
    const formEl = $("#data-form");
    const box = $("#entry-form");

    document.querySelectorAll('[data-action="open-form"]').forEach(b =>
        b.onclick = () => box.classList.remove("hidden")
    );

    document.querySelectorAll('[data-action="cancel-form"]').forEach(b =>
        b.onclick = () => box.classList.add("hidden")
    );

    document.querySelectorAll('[data-action="delete"]').forEach(b =>
        b.onclick = () => {
            if (confirm("Delete this item?")) {
                save(
                    kind,
                    getData(kind).filter(x => String(x.id) !== b.dataset.id)
                );
                render();
            }
        }
    );

    document.querySelectorAll('[data-action="toggle"]').forEach(b =>
        b.onclick = () => {
            const arr = getData(kind);
            const x = arr.find(x => String(x.id) === b.dataset.id);

            if (x) {
                x.done = !x.done;

                if (x.done) {
                    let stars = Number(localStorage.getItem("ch_stars") || 0);
                    localStorage.setItem("ch_stars", stars + 10);
                }

                save(kind, arr);
                render();
            }
        }
    );

    document.querySelectorAll('[data-action="edit"]').forEach(b =>
        b.onclick = () => {
            const arr = getData(kind);
            const x = arr.find(x => String(x.id) === b.dataset.id);

            if (!x) return;

            const newTitle = prompt(
                "Edit title/name:",
                x.title || x.name || ""
            );

            if (newTitle === null) return;

            x.title = newTitle;
            save(kind, arr);
            render();
        }
    );

    if (formEl) {
        formEl.onsubmit = e => {
            e.preventDefault();

            const obj = Object.fromEntries(
                new FormData(formEl).entries()
            );

            obj.id = Date.now();

            if (kind === "tasks") obj.done = false;

            save(kind, [...getData(kind), obj]);
            render();
        };
    }
}


// LOAD SUBJECTS FROM SUPABASE


async function renderSubjectsFromSupabase() {
    const { data, error } = await window.classhubSupabase
        .from("subjects")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        alert("Could not load subjects: " + error.message);
        return;
    }
    console.log("Subjects received from Supabase:", data);
console.log("Total subjects:", data.length);

    const subjects = data.map(subject => ({
        id: subject.id,
        title: subject.name,
        detail: subject.code || ""
    }));

    shell(
        heading(
            "My Subjects",
            "Create subject spaces to organize your learning.",
            btn("+ Add New", "open-form")
        ) +
        form(
            input("Subject name", "title", "e.g. Database Management Systems") +
            input("Course / semester", "detail", "e.g. Semester 3")
        ) +
        listItems(subjects, "subjects")
    );

    bindSupabaseSubjects();
}



// ADD SUBJECTS TO SUPABASE

function bindSupabaseSubjects() {
    console.log("bindSupabaseSubjects is running!");
    const deleteButtons = document.querySelectorAll(
    '[data-action="delete"]'
);

console.log("Number of Delete buttons:", deleteButtons.length);
    const formEl = document.querySelector("#data-form");
    const box = document.querySelector("#entry-form");

    document.querySelectorAll('[data-action="open-form"]').forEach(btn => {
        btn.onclick = () => box.classList.remove("hidden");
    });

    document.querySelectorAll('[data-action="cancel-form"]').forEach(btn => {
        btn.onclick = () => box.classList.add("hidden");
    });

    if (formEl) {
        formEl.onsubmit = async e => {
            e.preventDefault();

            const obj = Object.fromEntries(
                new FormData(formEl).entries()
            );

            const { error } = await window.classhubSupabase
                .from("subjects")
                .insert({
                    name: obj.title,
                    code: obj.detail
                });

            if (error) {
                alert("Error adding subject: " + error.message);
                return;
            }

            renderSubjectsFromSupabase();
        };
    }
    // EDIT SUBJECT
document.querySelectorAll('[data-action="edit"]').forEach(btn => {
    btn.onclick = async () => {
        const newName = prompt("Enter new subject name:");

        if (!newName || !newName.trim()) return;

        const { error } = await window.classhubSupabase
            .from("subjects")
            .update({ name: newName.trim() })
            .eq("id", btn.dataset.id);

        if (error) {
            alert("Could not update subject: " + error.message);
            return;
        }

        renderSubjectsFromSupabase();
    };
    console.log(
    "Delete buttons found:",
    document.querySelectorAll('[data-action="delete"]').length
);
});
// DELETE SUBJECT
document.querySelectorAll('[data-action="delete"]').forEach(btn => {
    console.log("Delete buttons found:", document.querySelectorAll('[data-action="delete"]').length);
    btn.onclick = async () => {
        if (!confirm("Are you sure you want to delete this subject?")) {
            return;
        }

        const { error } = await window.classhubSupabase
            .from("subjects")
            .delete()
            .eq("id", btn.dataset.id);

        if (error) {
            alert("Could not delete subject: " + error.message);
            return;
        }

        alert("Subject deleted successfully!");
        renderSubjectsFromSupabase();
    };
});
}


async function dashboard() {
    const supabase = window.classhubSupabase;

    shell(heading("Dashboard", "Loading your learning overview..."));

    // Fetch all dashboard data
    const [
        taskResult,
        subjectResult,
        deadlineResult,
        starsResult,
        activityResult
    ] = await Promise.all([
        supabase.from("tasks").select("*")
            .order("created_at", { ascending: false }),

        supabase.from("subjects").select("*"),

        supabase.from("deadlines").select("*"),

        supabase.from("user_stars").select("stars").maybeSingle(),

        supabase.from("task_completion_activity")
            .select("completed_at")
    ]);

    // Check for database errors
    if (
        taskResult.error ||
        subjectResult.error ||
        deadlineResult.error ||
        starsResult.error ||
        activityResult.error
    ) {
        console.error(
            taskResult.error,
            subjectResult.error,
            deadlineResult.error,
            starsResult.error,
            activityResult.error
        );

        shell(
            heading("Dashboard", "Unable to load your overview.") +
            `<div class="card empty">
                Please refresh and try again.
            </div>`
        );
        return;
    }

    // Store fetched data
    const tasks = taskResult.data || [];
    const subjects = subjectResult.data || [];
    const deadlines = deadlineResult.data || [];

    const done = tasks.filter(t => t.done).length;
    const pending = tasks.length - done;
    const stars = starsResult.data?.stars || 0;

    // Calculate study streaks using India local dates
    const dateKey = value => {
        const parts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date(value));

        const get = type =>
            parts.find(p => p.type === type).value;

        return `${get("year")}-${get("month")}-${get("day")}`;
    };

    const activityDates = new Set(
        activityResult.data.map(a => dateKey(a.completed_at))
    );

    const todayKey = dateKey(new Date());

    const dayNumber = key =>
        Date.parse(key + "T00:00:00Z") / 86400000;

    const todayNumber = dayNumber(todayKey);

    let currentStreak = 0;

    let checkDay = activityDates.has(todayKey)
        ? todayNumber
        : todayNumber - 1;

    while (
        activityDates.has(
            new Date(checkDay * 86400000)
                .toISOString()
                .slice(0, 10)
        )
    ) {
        currentStreak++;
        checkDay--;
    }

    // Calculate longest streak
    const sortedDays = [...activityDates]
        .map(dayNumber)
        .sort((a, b) => a - b);

    let longestStreak = 0;
    let runningStreak = 0;
    let previousDay = null;

    sortedDays.forEach(day => {
        if (
            previousDay !== null &&
            day === previousDay + 1
        ) {
            runningStreak++;
        } else {
            runningStreak = 1;
        }

        longestStreak = Math.max(
            longestStreak,
            runningStreak
        );

        previousDay = day;
    });

    const completedToday = activityDates.has(todayKey);

    // Overall progress
    const percentage = tasks.length
        ? Math.round(done / tasks.length * 100)
        : 0;

    const today = new Date();

    const todayText = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // Weekly progress
    const startOfWeek = new Date(today);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(
        today.getDate() - today.getDay()
    );

    const weekTasks = tasks.filter(t => {
        if (!t.date) return false;

        const d = new Date(t.date + "T00:00:00");

        return d >= startOfWeek && d <= today;
    });

    const weekDone = weekTasks.filter(t => t.done).length;

    const weekPercentage = weekTasks.length
        ? Math.round(weekDone / weekTasks.length * 100)
        : 0;

    // Subject-wise progress
    const subjectStats = subjects.map(s => {
        const related = tasks.filter(
            t => t.subject === s.name
        );

        return {
            name: s.name,
            total: related.length,
            completed: related.filter(t => t.done).length
        };
    }).filter(s => s.total > 0);

    // Render dashboard
    shell(
        heading(
            `Welcome back${getProfile().name ? `, ${esc(getProfile().name)}` : ""}! ✨`,
            "Make today count. Here's your personal learning overview."
        ) +

        `<div class="subtitle" style="margin:-12px 0 20px">
            ${todayText}
        </div>

        <!-- STATISTICS -->
        <div class="grid stats">

            <div class="card stat-card">
                <div class="stat-icon">▤</div>
                <div>
                    <div class="stat-number">${subjects.length}</div>
                    <div class="stat-label">My Subjects</div>
                </div>
            </div>

            <div class="card stat-card">
                <div class="stat-icon">✓</div>
                <div>
                    <div class="stat-number">${done}/${tasks.length}</div>
                    <div class="stat-label">Tasks Completed</div>
                </div>
            </div>

            <div class="card stat-card">
                <div class="stat-icon">◷</div>
                <div>
                    <div class="stat-number">${deadlines.length}</div>
                    <div class="stat-label">Deadlines Saved</div>
                </div>
            </div>

            <div class="card stat-card">
                <div class="stat-icon">★</div>
                <div>
                    <div class="stat-number">${stars}</div>
                    <div class="stat-label">Stars Earned</div>
                </div>
            </div>

        </div>

        <!-- STUDY STREAK -->
        <section class="card" style="margin-top:20px">

            <div class="card-heading">
                <h2>🔥 Study Streak</h2>
                <span class="pill">
                    ${completedToday ? "Active today ✓" : "Not active today"}
                </span>
            </div>

            <div class="grid stats" style="margin-top:15px">

                <div>
                    <div class="stat-number">
                        🔥 ${currentStreak}
                    </div>
                    <div class="stat-label">
                        Current Streak (days)
                    </div>
                </div>

                <div>
                    <div class="stat-number">
                        🏆 ${longestStreak}
                    </div>
                    <div class="stat-label">
                        Longest Streak (days)
                    </div>
                </div>

            </div>

            <p class="muted" style="margin-top:15px">
                Complete at least one task each day to build your streak!
            </p>

        </section>

        <div class="grid dashboard-grid">

            <!-- TODAY'S TASKS -->
            <section class="card">

                <div class="card-heading">
                    <h2>Today's Tasks</h2>
                    <span class="muted">${pending} pending</span>
                </div>

                ${tasks.length ? tasks.slice(0, 5).map(t => `
                    <div class="task-row ${t.done ? "done" : ""}">

                        <input type="checkbox"
                            data-task="${esc(t.id)}"
                            ${t.done ? "checked" : ""}>

                        <div class="task-info">
                            <strong>${esc(t.title)}</strong>
                            <small>
                                ${esc(t.subject || "Personal")}
                                · ${esc(t.date || "No date")}
                            </small>
                        </div>

                        <span class="pill">
                            ${esc(t.priority || "Normal")}
                        </span>

                    </div>
                `).join("") : `
                    <div class="empty">
                        No tasks yet. Add one from My Tasks.
                    </div>
                `}

                <div class="progress">
                    <span style="width:${percentage}%"></span>
                </div>

                <p class="muted" style="margin-top:8px">
                    ${percentage}% overall completion
                </p>

            </section>

            <!-- WEEKLY CIRCULAR PROGRESS -->
            <section class="card">

                <div class="card-heading">
                    <h2>Weekly Progress</h2>
                </div>

                <div style="display:flex;align-items:center;gap:24px;flex-wrap:wrap;margin-top:20px">

                    <div style="width:140px;height:140px;position:relative;flex-shrink:0">

                        <svg viewBox="0 0 120 120" width="140" height="140">

                            <circle
                                cx="60" cy="60" r="48"
                                fill="none"
                                stroke="var(--border)"
                                stroke-width="11"
                            />

                            <circle
                                cx="60" cy="60" r="48"
                                fill="none"
                                stroke="#8065D8"
                                stroke-width="11"
                                stroke-linecap="round"
                                stroke-dasharray="301.59"
                                stroke-dashoffset="${301.59 - (weekPercentage / 100 * 301.59)}"
                                transform="rotate(-90 60 60)"
                            />

                            <text x="60" y="56"
                                text-anchor="middle"
                                font-size="23"
                                font-weight="bold"
                                fill="currentColor">
                                ${weekPercentage}%
                            </text>

                            <text x="60" y="72"
                                text-anchor="middle"
                                font-size="9"
                                fill="currentColor">
                                Completed
                            </text>

                        </svg>
                    </div>

                    <div style="flex:1;min-width:120px">

                        <div style="margin-bottom:18px">
                            <strong style="color:#8065D8">
                                ● Completed
                            </strong>
                            <div style="font-size:25px;font-weight:700">
                                ${weekDone}
                            </div>
                        </div>

                        <div>
                            <strong class="muted">
                                ● Pending
                            </strong>
                            <div style="font-size:25px;font-weight:700">
                                ${weekTasks.length - weekDone}
                            </div>
                        </div>

                        <p class="muted">
                            ${weekTasks.length} total tasks this week
                        </p>

                    </div>
                </div>

            </section>

        </div>

        <!-- SUBJECT-WISE PROGRESS -->
        <section class="card" style="margin-top:20px">

            <div class="card-heading">
                <h2>Subject-wise Progress</h2>
            </div>

            ${subjectStats.length ? subjectStats.map(s => `
                <div style="margin:16px 0">

                    <div style="display:flex;justify-content:space-between;gap:10px">
                        <strong>${esc(s.name)}</strong>
                        <span class="muted">
                            ${s.completed}/${s.total} completed
                        </span>
                    </div>

                    <div class="progress" style="margin-top:8px">
                        <span style="width:${s.total ? s.completed / s.total * 100 : 0}%"></span>
                    </div>

                </div>
            `).join("") : `
                <div class="empty">
                    Add tasks with subject names to see subject-wise progress.
                </div>
            `}

        </section>

        <!-- QUICK ACTIONS -->
        <div class="grid dashboard-grid" style="margin-top:20px">

            <section class="card">

                <div class="card-heading">
                    <h2>Quick Actions</h2>
                </div>

                <div class="list">

                    <a class="item-card nav-link" href="index.html#subjects">
                        <div class="item-main">
                            <strong>📚 Organize subjects</strong>
                            <p>Keep notes and study resources together.</p>
                        </div>
                    </a>

                    <a class="item-card nav-link" href="index.html#timetable">
                        <div class="item-main">
                            <strong>📅 Plan your study time</strong>
                            <p>Create your weekly schedule.</p>
                        </div>
                    </a>

                    <a class="item-card nav-link" href="index.html#deadlines">
                        <div class="item-main">
                            <strong>⏰ Track deadlines</strong>
                            <p>Keep important dates in one place.</p>
                        </div>
                    </a>

                </div>

            </section>

        </div>`
    );

    // TASK COMPLETION
    document.querySelectorAll("[data-task]").forEach(checkbox => {

        checkbox.onchange = async () => {

            const taskId = checkbox.dataset.task;
            const newStatus = checkbox.checked;

            checkbox.disabled = true;

            const { error } = await supabase
                .from("tasks")
                .update({ done: newStatus })
                .eq("id", taskId);

            if (error) {
                alert("Could not update task: " + error.message);
                checkbox.checked = !newStatus;
                checkbox.disabled = false;
                return;
            }

            await dashboard();
        };

    });
}




async function saveAttachment(file,id){
 const db=await openFileDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(DB_STORE,"readwrite");
  tx.objectStore(DB_STORE).put({id,name:file.name,type:file.type,size:file.size,blob:file});
  tx.oncomplete=()=>{db.close();resolve();};
  tx.onerror=()=>{db.close();reject(tx.error);};
 });
}
async function getAttachment(id){
 const db=await openFileDB();
 return new Promise((resolve,reject)=>{
  const req=db.transaction(DB_STORE,"readonly").objectStore(DB_STORE).get(id);
  req.onsuccess=()=>{db.close();resolve(req.result||null);};
  req.onerror=()=>{db.close();reject(req.error);};
 });
}
async function removeAttachment(id){
 const db=await openFileDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(DB_STORE,"readwrite");tx.objectStore(DB_STORE).delete(id);
  tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};
 });
}
function youtubeEmbed(url){
 try{
  const u=new URL(url);
  let id="";
  if(u.hostname.includes("youtu.be"))id=u.pathname.slice(1);
  else if(u.hostname.includes("youtube.com"))id=u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).pop();
  return /^[a-zA-Z0-9_-]{11}$/.test(id)?`https://www.youtube-nocookie.com/embed/${id}`:"";
 }catch{return "";}
}

async function renderSharedNotes() {
    shell(
        heading(
            "Shared Notes",
            "Keep PDFs, documents, images, audio and useful video links together.",
            btn("+ Add Resource", "open-form")
        ) +
        `<section class="card form-card hidden" id="entry-form">
            <form id="note-form">
                <div class="form-grid">
                    ${input("Title", "title", "e.g. SQL joins – class notes")}
                    ${input("Subject", "subject", "e.g. DBMS")}

                    <div class="full">
                        <label class="field-label">YouTube link (optional)</label>
                        <input class="field" name="youtube" type="url"
                            placeholder="Paste a YouTube video URL">
                    </div>

                    <div class="full">
                        <label class="field-label">Upload files (PDF, Word, PowerPoint, images, audio)</label>
                        <input class="field" name="files" id="note-files"
                            type="file" multiple
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.gif,.webp,.mp3,.wav,.ogg,.m4a,.aac,.mp4">
                    </div>

                    <div class="full">
                        <label class="field-label">Description / notes (optional)</label>
                        <textarea class="field" name="detail" rows="3"
                            placeholder="Add a short description..."></textarea>
                    </div>
                </div>

                <p class="muted" style="margin-top:10px">
                    Your resources are uploaded securely to your ClassHub account.
                </p>

                <div class="form-actions">
                    <button type="button" class="btn secondary"
                        data-action="cancel-form">Cancel</button>
                    <button class="btn" type="submit">Save Resource</button>
                </div>
            </form>
        </section>
        <div id="resource-list" class="list">Loading resources...</div>`
    );

    const form = $("#entry-form");
    const list = $("#resource-list");
    const supabase = window.classhubSupabase;

    $("[data-action='open-form']").onclick = () => {
        form.classList.remove("hidden");
    };

    form.querySelector("[data-action='cancel-form']").onclick = () => {
        form.classList.add("hidden");
    };

    // Load resources from Supabase
    async function loadNotes() {
        const { data, error } = await supabase
            .from("shared_notes")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error(error);
            list.innerHTML = `<div class="card empty">
                Could not load resources: ${esc(error.message)}
            </div>`;
            return;
        }

        if (!data || !data.length) {
            list.innerHTML = `<div class="card empty">
                No resources saved yet. Add your first PDF, document,
                image, audio file or YouTube link.
            </div>`;
            return;
        }

        list.innerHTML = data.map(n => `
            <article class="card" style="margin-bottom:13px">
                <div class="card-heading">
                    <div>
                        <h2>${esc(n.title)}</h2>
                        <p class="muted" style="margin-top:5px">
                            ${esc(n.subject || "")}
                        </p>
                    </div>
                    <button class="icon-btn delete"
                        data-remove-note="${esc(n.id)}">Delete</button>
                </div>

                ${n.detail ? `
                    <p class="subtitle" style="margin-bottom:12px">
                        ${esc(n.detail)}
                    </p>` : ""}

                ${(n.files || []).length ? `
                    <div class="list">
                        ${n.files.map((f, i) => `
                            <div class="data-row">
                                <div class="item-main">
                                    <strong>📎 ${esc(f.name)}</strong>
                                    <small>
                                        ${(Number(f.size || 0) / 1024 / 1024).toFixed(2)} MB
                                    </small>
                                </div>
                                <button class="icon-btn"
                                    data-open-file="${esc(n.id)}"
                                    data-file-index="${i}">
                                    Open / Download
                                </button>
                            </div>
                        `).join("")}
                    </div>` : ""}

                ${n.youtube ? `
                    <div style="margin-top:13px">
                        <a class="btn secondary"
                            href="${esc(n.youtube)}"
                            target="_blank" rel="noopener">
                            ▶ Open YouTube video
                        </a>
                        <div class="video-frame"
                            style="margin-top:12px;aspect-ratio:16/9;max-width:560px">
                            <iframe src="${youtubeEmbed(n.youtube)}"
                                title="YouTube video" allowfullscreen
                                style="width:100%;height:100%;border:0;border-radius:12px">
                            </iframe>
                        </div>
                    </div>` : ""}
            </article>
        `).join("");

        // Delete resource
        list.querySelectorAll("[data-remove-note]").forEach(button => {
            button.onclick = async () => {
                if (!confirm("Delete this resource and its uploaded files?")) return;

                button.disabled = true;

                const note = data.find(
                    n => String(n.id) === button.dataset.removeNote
                );

                try {
                    const paths = (note?.files || [])
                        .map(f => f.path)
                        .filter(Boolean);

                    if (paths.length) {
                        const { error: storageError } = await supabase
                            .storage
                            .from("classhub-files")
                            .remove(paths);

                        if (storageError) throw storageError;
                    }

                    const { error } = await supabase
                        .from("shared_notes")
                        .delete()
                        .eq("id", button.dataset.removeNote);

                    if (error) throw error;

                    alert("Resource deleted successfully!");
                    await loadNotes();

                } catch (err) {
                    console.error(err);
                    alert("Could not delete resource: " + err.message);
                    button.disabled = false;
                }
            };
        });

        // Open or download uploaded file
        list.querySelectorAll("[data-open-file]").forEach(button => {
            button.onclick = async () => {
                button.disabled = true;

                try {
                    const note = data.find(
                        n => String(n.id) === button.dataset.openFile
                    );

                    const file = note?.files?.[
                        Number(button.dataset.fileIndex)
                    ];

                    if (!file?.path) {
                        throw new Error("File information not found.");
                    }

                    const { data: signedData, error } = await supabase
                        .storage
                        .from("classhub-files")
                        .createSignedUrl(file.path, 60);

                    if (error) throw error;

                    const a = document.createElement("a");
                    a.href = signedData.signedUrl;
                    a.target = "_blank";
                    a.rel = "noopener";
                    a.download = file.name;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();

                } catch (err) {
                    console.error(err);
                    alert("Unable to open file: " + err.message);
                } finally {
                    button.disabled = false;
                }
            };
        });
    }

    // Upload and save a new resource
    $("#note-form").onsubmit = async e => {
        e.preventDefault();

        const submitButton = e.currentTarget.querySelector(
            "button[type='submit']"
        );

        const fd = new FormData(e.currentTarget);

        const title = String(fd.get("title") || "").trim();
        const subject = String(fd.get("subject") || "").trim();
        const youtube = String(fd.get("youtube") || "").trim();
        const detail = String(fd.get("detail") || "").trim();
        const files = [...$("#note-files").files];

        if (!title || !subject) {
            alert("Please enter a title and subject.");
            return;
        }

        if (youtube && !youtubeEmbed(youtube)) {
            alert("Please enter a valid YouTube video link.");
            return;
        }

        if (!files.length && !youtube && !detail) {
            alert("Add at least one file, YouTube link or description.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Uploading...";

        const uploadedFiles = [];

        try {
            const { data: userData, error: userError } =
                await supabase.auth.getUser();

            if (userError || !userData.user) {
                throw new Error("Please log in again.");
            }

            const userId = userData.user.id;

            // Upload each file to Supabase Storage
            for (const file of files) {
                const safeName = file.name.replace(
                    /[^a-zA-Z0-9._-]/g, "_"
                );

                const path =
                    `${userId}/${crypto.randomUUID()}_${safeName}`;

                const { error: uploadError } = await supabase
                    .storage
                    .from("classhub-files")
                    .upload(path, file, {
                        contentType: file.type || "application/octet-stream",
                        upsert: false
                    });

                if (uploadError) throw uploadError;

                uploadedFiles.push({
                    path: path,
                    name: file.name,
                    type: file.type,
                    size: file.size
                });
            }

            // Save resource details in the database
            const { error: insertError } = await supabase
                .from("shared_notes")
                .insert({
                    title: title,
                    subject: subject,
                    youtube: youtube || null,
                    detail: detail || null,
                    files: uploadedFiles
                });

            if (insertError) throw insertError;

            alert("Resource saved successfully!");
            render();

        } catch (err) {
            console.error("Shared Notes error:", err);

            // Clean up files if saving the resource failed
            if (uploadedFiles.length) {
                const paths = uploadedFiles.map(f => f.path);

                const { error: cleanupError } = await supabase
                    .storage
                    .from("classhub-files")
                    .remove(paths);

                if (cleanupError) {
                    console.error("File cleanup error:", cleanupError);
                }
            }

            alert("Could not save resource: " + err.message);

            submitButton.disabled = false;
            submitButton.textContent = "Save Resource";
        }
    };

    await loadNotes();
}


function render(){
 const f=(label,name,ph="",type="text",full=false)=>input(label,name,ph,type,full);
 switch(page){
 case "dashboard":dashboard();break;
 case "subjects":
    renderSubjectsFromSupabase();
    break;
case "tasks":
    renderTasksFromSupabase();
    break;
case "deadlines":
    renderDeadlinesFromSupabase();
    break;
case "timetable":
    renderTimetableFromSupabase();
    break;
 case "groups":
    renderGroupsFromSupabase();
    break;
 case "shared-notes":renderSharedNotes();break;

case "achievements":
    renderAchievementsFromSupabase();
    break;

 case "settings":{
 const profile=getProfile();
 const themes=[["lavender","Lavender + Blue","Soft purple with blue accents","🌸"],["blue","Ocean Blue","Calm shades of blue","🌊"],["pink","Blush Pink","Soft pink and rose shades","🌷"],["mint","Fresh Mint","Fresh green and mint shades","🌿"],["peach","Warm Peach","Warm peach and orange shades","🍑"],["dark","Midnight Dark","A comfortable dark interface","🌙"]];
 const currentTheme=localStorage.getItem("ch_theme")||"lavender";
 shell(heading("Settings","Make ClassHub feel like yours.")+`
 <div class="settings-layout">
  <section class="card settings-card">
   <div class="settings-title"><span class="settings-icon">👤</span><div><h2>Personal details</h2><p class="muted">Add details to personalize your student profile.</p></div></div>
   <form id="profile-form"><div class="form-grid">
    <div><label class="field-label">Full name</label><input class="field" name="name" placeholder="Enter your name" value="${esc(profile.name||localStorage.getItem("ch_name")||"")}"></div>
    <div><label class="field-label">College / Institution</label><input class="field" name="college" placeholder="Enter your college name" value="${esc(profile.college||"")}"></div>
    <div><label class="field-label">Course / Branch</label><input class="field" name="course" placeholder="e.g. B.Tech - CSE" value="${esc(profile.course||"")}"></div>
    <div><label class="field-label">Class / Section</label><input class="field" name="className" placeholder="e.g. 2nd Year - Section A" value="${esc(profile.className||"")}"></div>
    <div><label class="field-label">Current year</label><select class="field" name="year"><option value="">Select your year</option>${["1st Year","2nd Year","3rd Year","4th Year","Other"].map(y=>`<option ${profile.year===y?"selected":""}>${y}</option>`).join("")}</select></div>
    <div><label class="field-label">Birthday</label><input class="field" name="birthday" type="date" value="${esc(profile.birthday||"")}"></div>
   </div><div class="form-actions"><button class="btn" type="submit">Save personal details</button></div></form>
   <p class="muted settings-note">Birthday is optional. Your profile details are stored only in this browser on this device.</p>
  </section>
  <section class="card settings-card"><div class="settings-title"><span class="settings-icon">🎨</span><div><h2>Choose your theme</h2><p class="muted">Pick a colour style for your whole ClassHub workspace.</p></div></div>
   <div class="theme-grid">${themes.map(([id,name,desc,emoji])=>`<button type="button" class="theme-option ${currentTheme===id?"selected":""}" data-theme-choice="${id}"><span class="theme-swatch ${id}">${emoji}</span><span class="theme-copy"><strong>${name}</strong><small>${desc}</small></span><span class="theme-check">✓</span></button>`).join("")}</div>
   <p class="muted settings-note">Your theme choice is saved automatically and applies to every ClassHub page.</p>
  </section>
  
  <section class="card settings-card privacy-card"><h2>Data & privacy</h2><p class="muted">ClassHub currently saves your information on this browser. It is not yet connected to online accounts or cloud sync.</p><button class="btn danger" id="clear-data" style="margin-top:16px">Clear all ClassHub data</button></section>
 </div>`);
 $("#profile-form").onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget).entries());localStorage.setItem("ch_profile",JSON.stringify(data));localStorage.setItem("ch_name",data.name||"Student");const avatar=$("#avatar");if(avatar)avatar.textContent=(data.name||"S").trim().charAt(0).toUpperCase()||"S";toast("Personal details saved");};
 document.querySelectorAll("[data-theme-choice]").forEach(button=>button.addEventListener("click",()=>{const theme=button.dataset.themeChoice;localStorage.setItem("ch_theme",theme);applySavedTheme();document.querySelectorAll("[data-theme-choice]").forEach(item=>item.classList.toggle("selected",item===button));toast("Theme updated");}));
 
 $("#clear-data").onclick=()=>{if(confirm("This will erase all ClassHub data saved in this browser. Continue?")){Object.keys(localStorage).filter(k=>k.startsWith("ch_")).forEach(k=>localStorage.removeItem(k));render();}};
 break;
 }
 default:dashboard();
 }
 const name=localStorage.getItem("ch_name");if(name&&$("#avatar"))$("#avatar").textContent=name[0].toUpperCase();
}
function toast(msg){const el=document.createElement("div");el.className="toast";el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),2200)}


function showLockScreen(){
 const config=(()=>{try{return JSON.parse(localStorage.getItem("ch_lock"));}catch{return null;}})();if(!config)return;
 const app=$("#app");if(!app)return;
 app.innerHTML=`<div class="lock-screen"><section class="lock-panel"><div class="lock-logo">✦</div><h1>ClassHub is locked</h1><p class="muted">Enter your ${config.type==="pin"?"PIN":config.type==="password"?"password":"pattern"} to continue.</p>${config.type==="pattern"?`<div class="pattern-grid unlock-pattern">${Array.from({length:9},(_,i)=>`<button type="button" class="pattern-dot" data-unlock-dot="${i+1}">${i+1}</button>`).join("")}</div><p class="muted" id="unlock-feedback">Select your pattern.</p>`:`<input class="field unlock-input" id="unlock-secret" type="password" ${config.type==="pin"?'inputmode="numeric"':''} autocomplete="current-password" placeholder="${config.type==="pin"?"Enter PIN":"Enter password"}">`}<button class="btn lock-submit" id="unlock-button">Unlock ClassHub</button><p class="lock-error" id="lock-error" role="alert"></p></section></div>`;
 let selected=[];document.querySelectorAll("[data-unlock-dot]").forEach(b=>b.onclick=()=>{const n=Number(b.dataset.unlockDot);if(selected.includes(n)){selected=[];document.querySelectorAll("[data-unlock-dot]").forEach(x=>x.classList.remove("chosen"));}else{selected.push(n);b.classList.add("chosen");}$("#unlock-feedback").textContent=`${selected.length} dots selected`;});
 const unlock=async()=>{try{const secret=config.type==="pattern"?selected.join("-"):$("#unlock-secret")?.value||"";if(!secret){$("#lock-error").textContent="Enter your unlock method.";return;}const hash=await hashLockSecret(secret,config.salt);if(hash!==config.hash){$("#lock-error").textContent="That does not match. Try again.";selected=[];document.querySelectorAll("[data-unlock-dot]").forEach(x=>x.classList.remove("chosen"));if($("#unlock-secret"))$("#unlock-secret").value="";return;}sessionStorage.setItem("ch_unlocked","yes");render();}catch(err){$("#lock-error").textContent=err.message||"Unable to unlock.";}};
 $("#unlock-button").onclick=unlock;$("#unlock-secret")?.addEventListener("keydown",e=>{if(e.key==="Enter")unlock();});
}
// CHECK LOGIN BEFORE SHOWING CLASSHUB

async function startClassHub() {

    const { data: { session }, error } =
        await window.classhubSupabase.auth.getSession();

    if (error || !session) {
        window.location.replace(
            isSub ? "../login.html" : "login.html"
        );
        return;
    }

  console.log("Logged in as:", session.user.email);

// Move all sections into the main application page
if (isSub) {
    window.location.replace("../index.html#" + page);
    return;
}

render();

    if (
        localStorage.getItem("ch_lock") &&
        sessionStorage.getItem("ch_unlocked") !== "yes"
    ) {
        showLockScreen();
    }
}

startClassHub();
// LOAD TASKS FROM SUPABASE

async function renderTasksFromSupabase() {
    const { data, error } = await window.classhubSupabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        alert("Could not load tasks: " + error.message);
        return;
    }

    const tasks = data.map(task => ({
        id: task.id,
        title: task.title,
        detail: [
            task.subject,
            task.date,
            task.time,
            task.priority
        ].filter(Boolean).join(" · "),
        done: task.done
    }));

    shell(
        heading(
            "My Tasks",
            "Organize and track your study tasks.",
            btn("+ Add Task", "open-form")
        ) +
        form(
            input("Task name", "title", "Enter task name") +
            input("Subject", "subject", "Enter subject") +
            input("Due date", "date", "", "date") +
            input("Time", "time", "", "time") +
            `<div>
                <label class="field-label">Priority</label>
                <select class="field" name="priority">
                    <option>Low</option>
                    <option selected>Medium</option>
                    <option>High</option>
                </select>
            </div>`
        ) +
        listItems(tasks, "tasks")
    );

    bindSupabaseTasks();
}


// ADD, EDIT, DELETE AND COMPLETE TASKS

function bindSupabaseTasks() {
    const formEl = document.querySelector("#data-form");
    const box = document.querySelector("#entry-form");

    document.querySelectorAll('[data-action="open-form"]').forEach(btn => {
        btn.onclick = () => box.classList.remove("hidden");
    });

    document.querySelectorAll('[data-action="cancel-form"]').forEach(btn => {
        btn.onclick = () => box.classList.add("hidden");
    });

    if (formEl) {
        formEl.onsubmit = async e => {
            e.preventDefault();

            const obj = Object.fromEntries(
                new FormData(formEl).entries()
            );

            const { error } = await window.classhubSupabase
                .from("tasks")
                .insert({
                    title: obj.title,
                    subject: obj.subject || null,
                    date: obj.date || null,
                    time: obj.time || null,
                    priority: obj.priority
                });

            if (error) {
                alert(error.message);
                return;
            }

            renderTasksFromSupabase();
        };
    }

    // DELETE
    document.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.onclick = async () => {
            if (!confirm("Delete this task?")) return;

            const { error } = await window.classhubSupabase
                .from("tasks")
                .delete()
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderTasksFromSupabase();
        };
    });

    // COMPLETE / UNDO
    document.querySelectorAll('[data-action="toggle"]').forEach(btn => {
        btn.onclick = async () => {
            const { error } = await window.classhubSupabase
                .from("tasks")
                .update({
                    done: btn.textContent.trim() !== "Undo"
                })
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderTasksFromSupabase();
        };
    });

    // EDIT
    document.querySelectorAll('[data-action="edit"]').forEach(btn => {
        btn.onclick = async () => {
            const newTitle = prompt("Enter new task name:");

            if (!newTitle || !newTitle.trim()) return;

            const { error } = await window.classhubSupabase
                .from("tasks")
                .update({ title: newTitle.trim() })
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderTasksFromSupabase();
        };
    });
}
// LOAD TIMETABLE

async function renderTimetableFromSupabase() {
    const { data, error } = await window.classhubSupabase
        .from("timetable")
        .select("*")
        .order("start_time");

    if (error) {
        alert(error.message);
        return;
    }

    const items = data.map(x => ({
        id: x.id,
        title: x.subject,
        detail: `${x.day} · ${x.start_time} - ${x.end_time} · ${x.room || ""}`
    }));

    shell(
        heading(
            "My Timetable",
            "Organize your weekly classes.",
            btn("+ Add Class", "open-form")
        ) +
        form(
            input("Subject", "subject", "Enter subject") +
            `<div>
                <label class="field-label">Day</label>
                <select class="field" name="day" required>
                    <option>Monday</option>
                    <option>Tuesday</option>
                    <option>Wednesday</option>
                    <option>Thursday</option>
                    <option>Friday</option>
                    <option>Saturday</option>
                    <option>Sunday</option>
                </select>
            </div>` +
            input("Start time", "start_time", "", "time") +
            input("End time", "end_time", "", "time") +
            input("Classroom", "room", "Enter room number")
        ) +
        listItems(items, "timetable")
    );

    bindTimetable();
}


// TIMETABLE ACTIONS

function bindTimetable() {
    const formEl = document.querySelector("#data-form");
    const box = document.querySelector("#entry-form");

    document.querySelectorAll('[data-action="open-form"]').forEach(btn => {
        btn.onclick = () => box.classList.remove("hidden");
    });

    document.querySelectorAll('[data-action="cancel-form"]').forEach(btn => {
        btn.onclick = () => box.classList.add("hidden");
    });

    if (formEl) {
        formEl.onsubmit = async e => {
            e.preventDefault();

            const obj = Object.fromEntries(
                new FormData(formEl).entries()
            );

            if (obj.start_time >= obj.end_time) {
                alert("End time must be later than start time.");
                return;
            }

            const { error } = await window.classhubSupabase
                .from("timetable")
                .insert(obj);

            if (error) {
                alert(error.message);
                return;
            }

            renderTimetableFromSupabase();
        };
    }

    document.querySelectorAll('[data-action="edit"]').forEach(btn => {
        btn.onclick = async () => {
            const subject = prompt("Enter new subject name:");
            if (!subject || !subject.trim()) return;

            const { error } = await window.classhubSupabase
                .from("timetable")
                .update({ subject: subject.trim() })
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderTimetableFromSupabase();
        };
    });

    document.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.onclick = async () => {
            if (!confirm("Delete this class?")) return;

            const { error } = await window.classhubSupabase
                .from("timetable")
                .delete()
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderTimetableFromSupabase();
        };
    });
}
// LOAD DEADLINES

async function renderDeadlinesFromSupabase() {
    const { data, error } = await window.classhubSupabase
        .from("deadlines")
        .select("*")
        .order("due_date", { ascending: true });

    if (error) {
        alert("Could not load deadlines: " + error.message);
        return;
    }

    const items = data.map(x => ({
        id: x.id,
        title: x.title,
        detail: `${x.subject || ""} · ${x.due_date} · ${x.priority}`,
        done: x.completed
    }));

    shell(
        heading("My Deadlines", "Keep track of important submissions.",
            btn("+ Add Deadline", "open-form")
        ) +
        form(
            input("Deadline name", "title", "Enter deadline") +
            input("Subject", "subject", "Enter subject") +
            input("Due date", "due_date", "", "date") +
            `<div>
                <label class="field-label">Priority</label>
                <select class="field" name="priority">
                    <option>Low</option>
                    <option selected>Medium</option>
                    <option>High</option>
                </select>
            </div>`
        ) +
        listItems(items, "deadlines")
    );

    bindDeadlines();
}


// DEADLINE ACTIONS

function bindDeadlines() {
    const formEl = document.querySelector("#data-form");
    const box = document.querySelector("#entry-form");

    document.querySelectorAll('[data-action="open-form"]').forEach(btn => {
        btn.onclick = () => box.classList.remove("hidden");
    });

    document.querySelectorAll('[data-action="cancel-form"]').forEach(btn => {
        btn.onclick = () => box.classList.add("hidden");
    });

    if (formEl) {
        formEl.onsubmit = async e => {
            e.preventDefault();

            const obj = Object.fromEntries(new FormData(formEl).entries());

            const { error } = await window.classhubSupabase
                .from("deadlines")
                .insert({
                    title: obj.title,
                    subject: obj.subject || null,
                    due_date: obj.due_date,
                    priority: obj.priority
                });

            if (error) {
                alert(error.message);
                return;
            }

            renderDeadlinesFromSupabase();
        };
    }

    document.querySelectorAll('[data-action="edit"]').forEach(btn => {
        btn.onclick = async () => {
            const title = prompt("Enter new deadline name:");
            if (!title || !title.trim()) return;

            const { error } = await window.classhubSupabase
                .from("deadlines")
                .update({ title: title.trim() })
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderDeadlinesFromSupabase();
        };
    });

    document.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.onclick = async () => {
            if (!confirm("Delete this deadline?")) return;

            const { error } = await window.classhubSupabase
                .from("deadlines")
                .delete()
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderDeadlinesFromSupabase();
        };
    });
}
// LOAD GROUPS

async function renderGroupsFromSupabase() {
    const { data, error } = await window.classhubSupabase
        .from("groups")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        alert("Could not load groups: " + error.message);
        return;
    }

    const items = data.map(group => ({
        id: group.id,
        title: group.name,
        detail: `${group.description || ""} · Code: ${group.invite_code}`
    }));

    shell(
        heading(
            "My Groups",
            "Organize your study groups.",
            btn("+ Create Group", "open-form")
        ) +
        form(
            input("Group name", "name", "e.g. DSA Study Group") +
            input("Description", "description", "Group details", "text", true)
        ) +
        listItems(items, "groups")
    );

    bindSupabaseGroups();
}


// GROUP ACTIONS

function bindSupabaseGroups() {
    const formEl = document.querySelector("#data-form");
    const box = document.querySelector("#entry-form");

    document.querySelectorAll('[data-action="open-form"]').forEach(btn => {
        btn.onclick = () => box.classList.remove("hidden");
    });

    document.querySelectorAll('[data-action="cancel-form"]').forEach(btn => {
        btn.onclick = () => box.classList.add("hidden");
    });

    if (formEl) {
        formEl.onsubmit = async e => {
            e.preventDefault();

            const obj = Object.fromEntries(new FormData(formEl).entries());

            const { error } = await window.classhubSupabase
                .from("groups")
                .insert({
                    name: obj.name,
                    description: obj.description || null
                });

            if (error) {
                alert(error.message);
                return;
            }

            renderGroupsFromSupabase();
        };
    }

    document.querySelectorAll('[data-action="edit"]').forEach(btn => {
        btn.onclick = async () => {
            const name = prompt("Enter new group name:");
            if (!name || !name.trim()) return;

            const { error } = await window.classhubSupabase
                .from("groups")
                .update({ name: name.trim() })
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderGroupsFromSupabase();
        };
    });

    document.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.onclick = async () => {
            if (!confirm("Delete this group?")) return;

            const { error } = await window.classhubSupabase
                .from("groups")
                .delete()
                .eq("id", btn.dataset.id);

            if (error) {
                alert(error.message);
                return;
            }

            renderGroupsFromSupabase();
        };
    });
}


async function renderAchievementsFromSupabase() {
    const supabase = window.classhubSupabase;

    shell(heading("Achievements", "Loading your achievements..."));

  const [taskResult, subjectResult, deadlineResult, starsResult, activityResult] =
    await Promise.all([
        supabase.from("tasks").select("*")
            .order("created_at", { ascending: false }),
        supabase.from("subjects").select("*"),
        supabase.from("deadlines").select("*"),
        supabase.from("user_stars").select("stars").maybeSingle(),
        supabase.from("task_completion_activity").select("completed_at")
    ]);

    if (taskResult.error || starsResult.error) {
        console.error(taskResult.error || starsResult.error);
        shell(heading("Achievements", "Could not load achievements."));
        return;
    }

    const tasks = taskResult.data || [];
    const completed = tasks.filter(t => t.done).length;
    const stars = starsResult.data?.stars || 0;

    shell(
        heading("Achievements", "Celebrate your learning progress.") +

        `<div class="grid stats">
            <div class="card stat-card">
                <div class="stat-icon">★</div>
                <div>
                    <div class="stat-number">${stars}</div>
                    <div class="stat-label">Stars earned</div>
                </div>
            </div>

            <div class="card stat-card">
                <div class="stat-icon">✓</div>
                <div>
                    <div class="stat-number">${completed}</div>
                    <div class="stat-label">Tasks completed</div>
                </div>
            </div>
        </div>

        <div class="grid badge-grid">
            <div class="card badge-card">
                <div class="badge-emoji">🌱</div>
                <h3>First Steps</h3>
                <p>${tasks.length > 0 ? "Achievement unlocked!" : "Add your first task to begin."}</p>
            </div>

            <div class="card badge-card">
                <div class="badge-emoji">⭐</div>
                <h3>Star Collector</h3>
                <p>${stars >= 50 ? "Achievement unlocked!" : `${stars}/50 stars earned.`}</p>
            </div>

            <div class="card badge-card">
                <div class="badge-emoji">🏆</div>
                <h3>Task Champion</h3>
                <p>${completed >= 10 ? "Achievement unlocked!" : `${completed}/10 tasks completed.`}</p>
            </div>
        </div>`
    );
}

