/* =========================================
   ACADEMIC SETUP JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Elements
  const modal = document.getElementById("sessionModal");
  const createBtn = document.getElementById("createSessionBtn");
  const closeBtn = document.getElementById("closeSessionModal");
  const cancelBtn = document.getElementById("cancelSession");
  const sessionForm = document.getElementById("sessionForm");
  const modalTitle = document.getElementById("modalTitle");
  const sessionName = document.getElementById("sessionName");
  const originalSession = document.getElementById("originalSession");
  const sessionsContainer = document.getElementById("sessionsContainer");
  const sessionCount = document.getElementById("sessionCount");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const sidebar = document.getElementById("principalSidebar");

  let editMode = false;

  // =====================================
  // MOBILE SIDEBAR
  // =====================================

  mobileMenuBtn?.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", (event) => {
    if (
      window.innerWidth <= 800 &&
      sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) &&
      !mobileMenuBtn.contains(event.target)
    ) {
      sidebar.classList.remove("open");
    }
  });

  // =====================================
  // MODAL FUNCTIONS
  // =====================================

  function openModal() {
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("show");
    document.body.style.overflow = "";
    sessionForm.reset();
    editMode = false;
    originalSession.value = "";
    modalTitle.textContent = "Create Academic Session";

    sessionForm.querySelectorAll("input[type='date']").forEach((input) => {
      input.disabled = false;
    });

    sessionForm.querySelectorAll(".form-group").forEach((group) => {
      group.style.display = "";
    });
  }

  createBtn.addEventListener("click", () => {
    sessionForm.reset();
    editMode = false;
    originalSession.value = "";
    modalTitle.textContent = "Create Academic Session";
    openModal();
  });

  closeBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  // =====================================
  // DATE FORMATTING
  // =====================================

  function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function validateDates() {
    const start = document.getElementById("sessionStart").value;
    const end = document.getElementById("sessionEnd").value;

    const terms = [
      [
        document.getElementById("term1Start").value,
        document.getElementById("term1End").value,
      ],
      [
        document.getElementById("term2Start").value,
        document.getElementById("term2End").value,
      ],
      [
        document.getElementById("term3Start").value,
        document.getElementById("term3End").value,
      ],
    ];

    if (start >= end) {
      alert("The session end date must be after the start date.");
      return false;
    }

    for (const [termStart, termEnd] of terms) {
      if (termStart >= termEnd) {
        alert("Each term must have a valid start and end date.");
        return false;
      }

      if (termStart < start || termEnd > end) {
        alert("Term dates must fall within the academic session.");
        return false;
      }
    }

    if (terms[0][1] >= terms[1][0] || terms[1][1] >= terms[2][0]) {
      alert("Academic terms must follow one another without overlapping.");
      return false;
    }

    return true;
  }

  // =====================================
  // SESSION DATA
  // =====================================

  function getSessionData() {
    return JSON.parse(localStorage.getItem("academicSessions") || "[]");
  }

  function saveSessionData(data) {
    localStorage.setItem("academicSessions", JSON.stringify(data));
  }

  function getDateValue(id) {
    return document.getElementById(id).value;
  }

  // =====================================
  // CREATE SESSION CARD
  // =====================================

  function createSessionCard(data) {
    const card = document.createElement("article");
    card.className = "session-card";

    const terms = [
      {
        name: "First Term",
        start: data.term1Start,
        end: data.term1End,
      },
      {
        name: "Second Term",
        start: data.term2Start,
        end: data.term2End,
      },
      {
        name: "Third Term",
        start: data.term3Start,
        end: data.term3End,
      },
    ];

    const termHTML = terms
      .map(
        (term) => `
            <div class="term-card">

                <div class="term-heading">
                    <h4>${term.name}</h4>
                    <span class="term-badge upcoming-badge">
                        Upcoming
                    </span>
                </div>

                <p>${formatDate(term.start)} – ${formatDate(term.end)}</p>

            </div>
        `,
      )
      .join("");

    card.innerHTML = `

            <div class="session-header">

                <div class="session-title">
                    <h3>${data.name} Session</h3>

                    <span class="session-badge completed-badge">
                        Upcoming
                    </span>
                </div>

                <div class="session-actions">

                    <button class="set-current-btn"
                            data-session="${data.name}">
                        Set as Current
                    </button>

                    <button class="edit-session-btn"
                            data-session="${data.name}">
                        ✏️ Edit
                    </button>

                </div>

            </div>

            <div class="session-meta">
                ${formatDate(data.start)} – ${formatDate(data.end)}
                <span>•</span>
                3 terms
            </div>

            <div class="terms-grid">
                ${termHTML}
            </div>

        `;

    card.dataset.session = data.name;

    return card;
  }

  // =====================================
  // SAVE SESSION
  // =====================================

  sessionForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateDates()) return;

    const data = {
      name: sessionName.value.trim(),
      start: getDateValue("sessionStart"),
      end: getDateValue("sessionEnd"),
      term1Start: getDateValue("term1Start"),
      term1End: getDateValue("term1End"),
      term2Start: getDateValue("term2Start"),
      term2End: getDateValue("term2End"),
      term3Start: getDateValue("term3Start"),
      term3End: getDateValue("term3End"),
    };

    if (!data.name) {
      alert("Please enter a session name.");
      return;
    }

    const storedSessions = getSessionData();

    if (editMode) {
      const oldName = originalSession.value;

      const card = [...sessionsContainer.children].find(
        (item) => item.dataset.session === oldName,
      );

      if (card) {
        card.querySelector(".session-title h3").textContent =
          `${data.name} Session`;

        card.querySelector(".session-meta").innerHTML =
          `${formatDate(data.start)} – ${formatDate(data.end)}
                    <span>•</span> 3 terms`;

        card.dataset.session = data.name;

        card.querySelectorAll("[data-session]").forEach((button) => {
          button.dataset.session = data.name;
        });
      }

      const index = storedSessions.findIndex((item) => item.name === oldName);

      if (index !== -1) {
        storedSessions[index] = data;
        saveSessionData(storedSessions);
      }

      alert("Academic session updated successfully.");
    } else {
      const duplicate = [...sessionsContainer.children].some(
        (card) => card.dataset.session === data.name,
      );

      if (duplicate) {
        alert("This academic session already exists.");
        return;
      }

      sessionsContainer.appendChild(createSessionCard(data));

      storedSessions.push(data);
      saveSessionData(storedSessions);

      alert("Academic session created successfully.");
    }

    updateSessionCount();
    closeModal();
  });

  // =====================================
  // EDIT SESSION
  // =====================================

  function editSession(name) {
    const card = [...sessionsContainer.children].find(
      (item) => item.dataset.session === name,
    );

    if (!card) return;

    const stored = getSessionData();
    const data = stored.find((item) => item.name === name);

    editMode = true;
    originalSession.value = name;

    sessionForm.reset();

    modalTitle.textContent = "Edit Academic Session";
    sessionName.value = name;

    const start = data?.start || "";
    const end = data?.end || "";

    document.getElementById("sessionStart").value = start;
    document.getElementById("sessionEnd").value = end;

    const fields = [
      ["term1Start", "term1End"],
      ["term2Start", "term2End"],
      ["term3Start", "term3End"],
    ];

    if (data) {
      fields.forEach((field, index) => {
        document.getElementById(field[0]).value = data[field[0]] || "";

        document.getElementById(field[1]).value = data[field[1]] || "";
      });
    }

    // Existing screenshot sessions have static dates.
    // For those, preserve their dates and allow name editing.
    const isStatic = !data;

    if (isStatic) {
      sessionForm.querySelectorAll("input[type='date']").forEach((input) => {
        input.required = false;
        input.disabled = true;
      });
    }

    openModal();
  }

  // =====================================
  // SET CURRENT SESSION
  // =====================================

  function setCurrentSession(name) {
    const confirmed = confirm(`Set ${name} as the current academic session?`);

    if (!confirmed) return;

    const cards = document.querySelectorAll(".session-card");

    cards.forEach((card) => {
      card.classList.remove("current-session");

      const title = card.querySelector(".session-title");

      const badge = title.querySelector(".session-badge");

      badge.textContent = "Completed";
      badge.className = "session-badge completed-badge";

      const actions = card.querySelector(".session-actions");

      if (actions && !actions.querySelector(".set-current-btn")) {
        const button = document.createElement("button");

        button.className = "set-current-btn";
        button.dataset.session = card.dataset.session;
        button.textContent = "Set as Current";

        actions.prepend(button);
      }
    });

    const selectedCard = [...cards].find(
      (card) => card.dataset.session === name,
    );

    if (!selectedCard) return;

    selectedCard.classList.add("current-session");

    const selectedBadge = selectedCard.querySelector(".session-badge");

    selectedBadge.textContent = "Current";
    selectedBadge.className = "session-badge current-badge";

    const setCurrentButton = selectedCard.querySelector(".set-current-btn");

    setCurrentButton?.remove();

    const overview = document.getElementById("currentSessionText");
    overview.textContent = name;

    localStorage.setItem("currentAcademicSession", name);

    alert(`${name} is now the current academic session.`);
  }

  // =====================================
  // EVENT DELEGATION
  // =====================================

  sessionsContainer.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-session-btn");
    const currentButton = event.target.closest(".set-current-btn");

    if (editButton) {
      editSession(editButton.dataset.session);
    }

    if (currentButton) {
      setCurrentSession(currentButton.dataset.session);
    }
  });

  // =====================================
  // SESSION COUNT
  // =====================================

  function updateSessionCount() {
    const total = sessionsContainer.querySelectorAll(".session-card").length;

    sessionCount.textContent = `${total} ${total === 1 ? "session" : "sessions"}`;
  }

  updateSessionCount();

  // =====================================
  // RESTORE CREATED SESSIONS
  // =====================================

  function restoreSessions() {
    const storedSessions = getSessionData();

    storedSessions.forEach((data) => {
      const exists = [...sessionsContainer.children].some(
        (card) => card.dataset.session === data.name,
      );

      if (!exists) {
        sessionsContainer.appendChild(createSessionCard(data));
      }
    });

    updateSessionCount();

    const savedCurrent = localStorage.getItem("currentAcademicSession");

    if (savedCurrent) {
      const card = [...sessionsContainer.children].find(
        (item) => item.dataset.session === savedCurrent,
      );

      if (card) {
        setCurrentSessionOnLoad(savedCurrent);
      }
    }
  }

  function setCurrentSessionOnLoad(name) {
    const cards = document.querySelectorAll(".session-card");

    cards.forEach((card) => {
      card.classList.remove("current-session");

      const badge = card.querySelector(".session-badge");

      if (badge) {
        badge.textContent = "Completed";
        badge.className = "session-badge completed-badge";
      }

      const button = card.querySelector(".set-current-btn");
      if (button) button.style.display = "";
    });

    const selectedCard = [...cards].find(
      (card) => card.dataset.session === name,
    );

    if (!selectedCard) return;

    selectedCard.classList.add("current-session");

    const badge = selectedCard.querySelector(".session-badge");

    badge.textContent = "Current";
    badge.className = "session-badge current-badge";

    const button = selectedCard.querySelector(".set-current-btn");
    if (button) button.style.display = "none";

    document.getElementById("currentSessionText").textContent = name;
  }

  restoreSessions();
});
