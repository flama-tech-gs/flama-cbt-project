document.addEventListener("DOMContentLoaded", () => {
  // =================================
  // INITIALIZE ICONS
  // =================================

  if (window.lucide) {
    lucide.createIcons();
  }

  // =================================
  // ELEMENT REFERENCES
  // =================================

  const sessionForm = document.getElementById("sessionForm");
  const numberOfTerms = document.getElementById("numberOfTerms");
  const termsBody = document.getElementById("termsBody");

  const sessionStart = document.getElementById("sessionStart");
  const sessionEnd = document.getElementById("sessionEnd");

  const errorMessage = document.getElementById("errorMessage");
  const validationMessage = document.getElementById("validationMessage");

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");

  // =================================
  // MOBILE SIDEBAR
  // =================================

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });

    document.addEventListener("click", (event) => {
      if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        sidebar.classList.remove("open");
      }
    });
  }

  // =================================
  // GENERATE TERM ROWS
  // =================================

  const termNames = ["First Term", "Second Term", "Third Term"];

  function generateTerms() {
    const totalTerms = Number(numberOfTerms.value);

    termsBody.innerHTML = "";

    for (let i = 0; i < totalTerms; i++) {
      const row = document.createElement("tr");

      row.innerHTML = `
                <td>
                    <span class="term-name">
                        ${termNames[i]}
                    </span>
                </td>

                <td>
                    <input
                        type="date"
                        class="term-date term-start"
                        data-term="${i}"
                        aria-label="${termNames[i]} start date"
                    >
                </td>

                <td>
                    <input
                        type="date"
                        class="term-date term-end"
                        data-term="${i}"
                        aria-label="${termNames[i]} end date"
                    >
                </td>

                <td>
                    <span class="duration">—</span>
                </td>
            `;

      termsBody.appendChild(row);
    }

    // Recalculate when term dates change
    termsBody.querySelectorAll("input[type='date']").forEach((input) => {
      input.addEventListener("change", () => {
        updateDurations();
        validateDates();
      });
    });

    updateDurations();
    validateDates();
  }

  // =================================
  // FORMAT DATE
  // =================================

  function parseDate(value) {
    if (!value) return null;

    const [year, month, day] = value.split("-").map(Number);

    return new Date(year, month - 1, day);
  }

  // =================================
  // CALCULATE TERM DURATION
  // =================================

  function updateDurations() {
    const rows = termsBody.querySelectorAll("tr");

    rows.forEach((row) => {
      const start = row.querySelector(".term-start").value;
      const end = row.querySelector(".term-end").value;

      const durationElement = row.querySelector(".duration");

      if (start && end) {
        const startDate = parseDate(start);
        const endDate = parseDate(end);

        const difference =
          Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

        if (difference > 0) {
          durationElement.textContent = `${difference} days`;
        } else {
          durationElement.textContent = "Invalid dates";
        }
      } else {
        durationElement.textContent = "—";
      }
    });
  }

  // =================================
  // VALIDATE SESSION AND TERM DATES
  // =================================

  function validateDates() {
    const startValue = sessionStart.value;
    const endValue = sessionEnd.value;

    const startDate = parseDate(startValue);
    const endDate = parseDate(endValue);

    const rows = Array.from(termsBody.querySelectorAll("tr"));

    const terms = rows.map((row) => ({
      start: row.querySelector(".term-start").value,
      end: row.querySelector(".term-end").value,
    }));

    let error = "";

    // Session date validation
    if (startDate && endDate && startDate > endDate) {
      error = "Session end date must be after the session start date.";
    }

    // Validate individual terms
    if (!error) {
      for (let i = 0; i < terms.length; i++) {
        const term = terms[i];

        if (!term.start || !term.end) {
          continue;
        }

        const termStart = parseDate(term.start);
        const termEnd = parseDate(term.end);

        if (termStart > termEnd) {
          error = `${termNames[i]} end date must be after its start date.`;
          break;
        }

        if (startDate && endDate) {
          if (termStart < startDate || termEnd > endDate) {
            error = `${termNames[i]} must fall within the session dates.`;
            break;
          }
        }

        // Check overlap with previous terms
        for (let j = 0; j < i; j++) {
          const previous = terms[j];

          if (!previous.start || !previous.end) {
            continue;
          }

          const previousStart = parseDate(previous.start);
          const previousEnd = parseDate(previous.end);

          if (termStart <= previousEnd && termEnd >= previousStart) {
            error = `${termNames[i]} overlaps with ${termNames[j]}.`;
            break;
          }
        }

        if (error) break;
      }
    }

    // Check chronological order
    if (!error) {
      const completedTerms = terms
        .map((term, index) => ({
          index,
          start: parseDate(term.start),
          end: parseDate(term.end),
        }))
        .filter((term) => term.start && term.end)
        .sort((a, b) => a.index - b.index);

      for (let i = 1; i < completedTerms.length; i++) {
        if (completedTerms[i].start <= completedTerms[i - 1].end) {
          error = "Terms must follow one another without overlapping.";
          break;
        }
      }
    }

    if (error) {
      errorMessage.textContent = error;
      errorMessage.style.display = "block";
      validationMessage.style.display = "none";
      return false;
    }

    errorMessage.textContent = "";
    errorMessage.style.display = "none";
    validationMessage.style.display = "flex";

    return true;
  }

  // =================================
  // UPDATE DATE LIMITS
  // =================================

  function updateDateLimits() {
    const start = sessionStart.value;
    const end = sessionEnd.value;

    const termInputs = termsBody.querySelectorAll("input");

    termInputs.forEach((input) => {
      if (input.classList.contains("term-start")) {
        input.min = start || "";
        input.max = end || "";
      }

      if (input.classList.contains("term-end")) {
        input.min = start || "";
        input.max = end || "";
      }
    });

    validateDates();
  }

  sessionStart.addEventListener("change", updateDateLimits);
  sessionEnd.addEventListener("change", updateDateLimits);

  // =================================
  // CHANGE NUMBER OF TERMS
  // =================================

  numberOfTerms.addEventListener("change", generateTerms);

  // =================================
  // SESSION NAME VALIDATION
  // =================================

  const sessionName = document.getElementById("sessionName");

  sessionName.addEventListener("input", () => {
    sessionName.setCustomValidity("");
  });

  // =================================
  // FORM SUBMISSION
  // =================================

  sessionForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = sessionName.value.trim();
    const start = sessionStart.value;
    const end = sessionEnd.value;
    const setCurrent = document.getElementById("setCurrent").checked;

    if (!name) {
      showError("Please enter an academic session name.");
      sessionName.focus();
      return;
    }

    if (!start || !end) {
      showError("Please select the session start and end dates.");
      return;
    }

    if (!validateDates()) {
      return;
    }

    const rows = Array.from(termsBody.querySelectorAll("tr"));

    const terms = rows.map((row, index) => {
      const termStart = row.querySelector(".term-start").value;
      const termEnd = row.querySelector(".term-end").value;

      return {
        name: termNames[index],
        startDate: termStart,
        endDate: termEnd,
      };
    });

    const incompleteTerm = terms.find(
      (term) => !term.startDate || !term.endDate,
    );

    if (incompleteTerm) {
      showError("Please select start and end dates for every term.");
      return;
    }

    // Prepare session data
    const sessionData = {
      id: Date.now(),
      name: name,
      startDate: start,
      endDate: end,
      numberOfTerms: terms.length,
      isCurrent: setCurrent,
      terms: terms,
      createdAt: new Date().toISOString(),
    };

    // Save to local storage (frontend demonstration)
    try {
      const savedSessions = JSON.parse(
        localStorage.getItem("academicSessions") || "[]",
      );

      if (
        savedSessions.some(
          (session) => session.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        showError("This academic session already exists.");
        return;
      }

      if (setCurrent) {
        savedSessions.forEach((session) => {
          session.isCurrent = false;
        });
      }

      savedSessions.push(sessionData);

      localStorage.setItem("academicSessions", JSON.stringify(savedSessions));

      alert("Academic session created successfully!");

      window.location.href = "../academic-setup/academic-setup.html";
    } catch (error) {
      showError("Unable to save the session. Please try again.");
    }
  });

  // =================================
  // DISPLAY ERROR
  // =================================

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
    validationMessage.style.display = "none";

    errorMessage.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  // =================================
  // INITIALIZE PAGE
  // =================================

  generateTerms();
});
