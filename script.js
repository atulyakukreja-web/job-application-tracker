const seed = [
    {
        id: 1,
        company: "Google",
        title: "Frontend Developer",
        date: "2026-08-21",
        status: "Interview",
        notes: "Technical interview scheduled."
    },
    {
        id: 2,
        company: "Microsoft",
        title: "Software Engineer",
        date: "2026-08-18",
        status: "Applied",
        notes: "Applied through careers portal."
    },
    {
        id: 3,
        company: "Adobe",
        title: "UI/UX Designer",
        date: "2026-08-12",
        status: "Offer",
        notes: "Offer received."
    },
    {
        id: 4,
        company: "Amazon",
        title: "Web Developer",
        date: "2026-08-08",
        status: "Rejected",
        notes: "Application closed."
    },
    {
        id: 5,
        company: "TCS",
        title: "Graduate Engineer Trainee",
        date: "2026-08-04",
        status: "Applied",
        notes: "Waiting for response."
    }
];

let apps =
    JSON.parse(
        localStorage.getItem("careerTrackApps") || "null"
    ) || seed;

let deleteId = null;

function save() {
    localStorage.setItem(
        "careerTrackApps",
        JSON.stringify(apps)
    );
}

function initials(name) {
    return name
        .trim()
        .split(/\s+/)
        .map(x => x[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

function formatDate(s) {
    const [y, m, d] = s.split("-");

    return `${d}/${m}/${y}`;
}

function updateStats() {
    document.getElementById("total").textContent =
        apps.length;

    ["Applied", "Interview", "Offer", "Rejected"].forEach(
        status => {
            document.getElementById(
                status.toLowerCase()
            ).textContent = apps.filter(
                a => a.status === status
            ).length;
        }
    );
}

function render() {
    const q = document
        .getElementById("search")
        .value
        .toLowerCase()
        .trim();

    const filter =
        document.getElementById("statusFilter").value;

    const sort =
        document.getElementById("sortBy").value;

    let list = apps.filter(
        a =>
            (filter === "All" ||
                a.status === filter) &&
            `${a.company} ${a.title}`
                .toLowerCase()
                .includes(q)
    );

    if (sort === "newest") {
        list.sort((a, b) =>
            b.date.localeCompare(a.date)
        );
    }

    if (sort === "oldest") {
        list.sort((a, b) =>
            a.date.localeCompare(b.date)
        );
    }

    if (sort === "company") {
        list.sort((a, b) =>
            a.company.localeCompare(b.company)
        );
    }

    const body =
        document.getElementById("appTable");

    const empty =
        document.getElementById("empty");

    body.innerHTML = list
        .map(
            a => `
                <tr>
                    <td>
                        <div class="company-cell">
                            <span class="company-logo">
                                ${initials(a.company)}
                            </span>
                            ${escapeHtml(a.company)}
                        </div>
                    </td>

                    <td>
                        <span class="job">
                            ${escapeHtml(a.title)}
                        </span>
                    </td>

                    <td>
                        <span class="date">
                            ${formatDate(a.date)}
                        </span>
                    </td>

                    <td>
                        <span class="status s-${a.status}">
                            ${a.status}
                        </span>
                    </td>

                    <td>
                        <div class="actions">
                            <button onclick="editApp(${a.id})">
                                ✎ Edit
                            </button>

                            <button
                                class="del"
                                onclick="askDelete(${a.id})"
                            >
                                Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `
        )
        .join("");

    empty.style.display =
        list.length ? "none" : "block";

    updateStats();
}

function escapeHtml(s) {
    return String(s).replace(
        /[&<>"']/g,
        c =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[c]
    );
}

function openForm(id = null) {
    document
        .getElementById("formModal")
        .classList.add("show");

    document.getElementById("editId").value =
        id || "";

    if (id) {
        const a = apps.find(
            x => x.id === id
        );

        document.getElementById(
            "formEyebrow"
        ).textContent = "EDIT APPLICATION";

        document.getElementById(
            "formTitle"
        ).textContent = "Edit Job Application";

        document.getElementById("company").value =
            a.company;

        document.getElementById("jobTitle").value =
            a.title;

        document.getElementById("date").value =
            a.date;

        document.getElementById("formStatus").value =
            a.status;

        document.getElementById("notes").value =
            a.notes || "";
    } else {
        document.getElementById(
            "formEyebrow"
        ).textContent = "NEW APPLICATION";

        document.getElementById(
            "formTitle"
        ).textContent = "Add Job Application";

        document
            .getElementById("appForm")
            .reset();

        document.getElementById("date").value =
            new Date()
                .toISOString()
                .slice(0, 10);
    }

    setTimeout(
        () =>
            document
                .getElementById("company")
                .focus(),
        50
    );
}

function closeForm() {
    document
        .getElementById("formModal")
        .classList.remove("show");
}

document
    .getElementById("appForm")
    .addEventListener("submit", e => {
        e.preventDefault();

        const id = Number(
            document.getElementById("editId").value
        );

        const data = {
            company: document
                .getElementById("company")
                .value
                .trim(),

            title: document
                .getElementById("jobTitle")
                .value
                .trim(),

            date:
                document.getElementById("date").value,

            status:
                document.getElementById("formStatus").value,

            notes: document
                .getElementById("notes")
                .value
                .trim()
        };

        if (
            !data.company ||
            !data.title ||
            !data.date
        ) {
            return;
        }

        if (id) {
            const i = apps.findIndex(
                a => a.id === id
            );

            apps[i] = {
                ...apps[i],
                ...data
            };

            showToast(
                "Application updated"
            );
        } else {
            apps.unshift({
                id: Date.now(),
                ...data
            });

            showToast(
                "Application added"
            );
        }

        save();
        render();
        closeForm();
    });

function editApp(id) {
    openForm(id);
}

function askDelete(id) {
    deleteId = id;

    document
        .getElementById("deleteModal")
        .classList.add("show");
}

function closeDelete() {
    deleteId = null;

    document
        .getElementById("deleteModal")
        .classList.remove("show");
}

function confirmDelete() {
    apps = apps.filter(
        a => a.id !== deleteId
    );

    save();
    render();
    closeDelete();

    showToast(
        "Application deleted"
    );
}

function showToast(msg) {
    const t =
        document.getElementById("toast");

    t.textContent = msg;

    t.classList.add("show");

    clearTimeout(window.tt);

    window.tt = setTimeout(
        () => t.classList.remove("show"),
        1600
    );
}

document
    .getElementById("formModal")
    .addEventListener("click", e => {
        if (e.target.id === "formModal") {
            closeForm();
        }
    });

document
    .getElementById("deleteModal")
    .addEventListener("click", e => {
        if (e.target.id === "deleteModal") {
            closeDelete();
        }
    });

render();