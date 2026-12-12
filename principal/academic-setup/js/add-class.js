document.addEventListener("DOMContentLoaded", () => {
  // =====================================
  // ELEMENTS
  // =====================================

  const form = document.getElementById("addClassForm");
  const className = document.getElementById("className");
  const classLevel = document.getElementById("classLevel");

  const armsContainer = document.getElementById("armsContainer");
  const addArmBtn = document.getElementById("addArmBtn");

  const subjectsContainer = document.getElementById("subjectsContainer");
  const selectedCount = document.getElementById("selectedCount");
  const selectAllBtn = document.getElementById("selectAllBtn");

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");

  // =====================================
  // TEACHER DATA
  // Replace with actual teacher records
  // =====================================

  const teachers = [
    "Mrs. Eze Chinyere",
    "Mr. Okafor Emeka",
    "Mrs. Osei Abena",
    "Mr. Bamidele Ayo",
    "Mrs. Nwankwo Chika",
    "Dr. Chukwu Emeka",
    "Mr. Adewale James",
    "Mrs. Grace Johnson",
  ];

  // =====================================
  // SUBJECT DATA
  // =====================================

  const subjects = [
    "Mathematics",
    "English Language",
    "Basic Science",
    "Civic Education",
    "Computer Studies",
    "Social Studies",
    "Business Studies",
    "Yoruba",
    "French",
    "CRS",
    "Physical Education",
    "Agricultural Science",
    "Home Economics",
    "Technical Drawing",
  ];

  // The first eight subjects are selected
  // by default, matching the screenshot.

  const selectedSubjects = new Set(subjects.slice(0, 8));

  // =====================================
  // ESCAPE HTML
  // =====================================

  function escapeHTML(value) {
    return String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[char],
    );
  }

  // =====================================
  // ARM MANAGEMENT
  // =====================================

  let armCount = 0;

  function generateArmLabel(index) {
    let label = "";

    while (index >= 0) {
      label = String.fromCharCode((index % 26) + 65) + label;
      index = Math.floor(index / 26) - 1;
    }

    return label;
  }

  function addArm() {
    const armLabel = generateArmLabel(armCount);

    const row = document.createElement("tr");

    row.className = "arm-row";

    row.innerHTML = `

            <td>
                <span class="arm-badge">
                    Arm ${armLabel}
                </span>
            </td>

            <td>

                <select
                    class="teacher-select"
                    required
                    aria-label="Class teacher for Arm ${armLabel}"
                >

                    <option value="" disabled selected>
                        Select class teacher
                    </option>

                    ${teachers
                      .map(
                        (teacher) => `
                        <option value="${escapeHTML(teacher)}">
                            ${escapeHTML(teacher)}
                        </option>
                    `,
                      )
                      .join("")}

                </select>

            </td>

            <td>

                <input
                    type="number"
                    class="capacity-input"
                    placeholder="e.g 40"
                    min="1"
                    max="200"
                    required
                    aria-label="Capacity for Arm ${armLabel}"
                >

            </td>

            <td>

                <button
                    type="button"
                    class="remove-arm-btn"
                    aria-label="Remove Arm ${armLabel}"
                    title="Remove arm"
                >
                    <i data-lucide="x"></i>
                </button>

            </td>

        `;

    armsContainer.appendChild(row);

    armCount++;

    refreshIcons();

    updateArmButtons();
  }

  // Add arm button

  addArmBtn.addEventListener("click", () => {
    addArm();
  });

  // Remove arm

  armsContainer.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".remove-arm-btn");

    if (!removeButton) return;

    const rows = armsContainer.querySelectorAll(".arm-row");

    if (rows.length <= 1) {
      alert("A class must have at least one arm.");
      return;
    }

    removeButton.closest(".arm-row").remove();

    updateArmButtons();
  });

  function updateArmButtons() {
    const rows = armsContainer.querySelectorAll(".arm-row");

    rows.forEach((row) => {
      const removeButton = row.querySelector(".remove-arm-btn");

      removeButton.disabled = rows.length <= 1;

      removeButton.style.opacity = rows.length <= 1 ? "0.3" : "1";
    });
  }

  // Start with three arms

  addArm();
  addArm();
  addArm();

  // =====================================
  // SUBJECT MANAGEMENT
  // =====================================

  function renderSubjects() {
    subjectsContainer.innerHTML = subjects
      .map((subject) => {
        const isSelected = selectedSubjects.has(subject);

        return `

                <button
                    type="button"
                    class="subject-chip ${isSelected ? "selected" : ""}"
                    data-subject="${escapeHTML(subject)}"
                    aria-pressed="${isSelected}"
                >

                    ${isSelected ? '<i data-lucide="check"></i>' : ""}

                    ${escapeHTML(subject)}

                </button>

            `;
      })
      .join("");

    updateSelectedCount();

    refreshIcons();
  }

  // Toggle subject selection

  subjectsContainer.addEventListener("click", (event) => {
    const button = event.target.closest(".subject-chip");

    if (!button) return;

    const subject = button.dataset.subject;

    if (selectedSubjects.has(subject)) {
      selectedSubjects.delete(subject);
    } else {
      selectedSubjects.add(subject);
    }

    renderSubjects();
  });

  // Update selected count

  function updateSelectedCount() {
    selectedCount.textContent = selectedSubjects.size;

    const allSelected = selectedSubjects.size === subjects.length;

    selectAllBtn.textContent = allSelected ? "Deselect all" : "Select all";
  }

  // Select all / deselect all

  selectAllBtn.addEventListener("click", () => {
    if (selectedSubjects.size === subjects.length) {
      selectedSubjects.clear();
    } else {
      subjects.forEach((subject) => {
        selectedSubjects.add(subject);
      });
    }

    renderSubjects();
  });

  // Initial subject rendering

  renderSubjects();

  // =====================================
  // CLASS LEVEL VALIDATION
  // =====================================

  classLevel.addEventListener("change", () => {
    classLevel.classList.remove("invalid");
  });

  // =====================================
  // SAVE CLASS
  // =====================================

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = className.value.trim();

    const level = classLevel.value;

    const armRows = armsContainer.querySelectorAll(".arm-row");

    // Validate class name

    if (!name) {
      alert("Please enter a class name.");

      className.focus();

      return;
    }

    // Validate level

    if (!level) {
      alert("Please select a class level.");

      classLevel.focus();

      return;
    }

    // Validate at least one subject

    if (selectedSubjects.size === 0) {
      alert("Please select at least one subject.");

      subjectsContainer.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      return;
    }

    // Collect arm information

    const arms = [];

    let invalidArm = false;

    armRows.forEach((row, index) => {
      const teacher = row.querySelector(".teacher-select").value;

      const capacity = Number(row.querySelector(".capacity-input").value);

      if (
        !teacher ||
        !Number.isInteger(capacity) ||
        capacity < 1 ||
        capacity > 200
      ) {
        invalidArm = true;

        return;
      }

      arms.push({
        name: `Arm ${generateArmLabel(index)}`,

        teacher: teacher,

        capacity: capacity,
      });
    });

    if (invalidArm) {
      alert("Please assign a teacher and valid capacity to every arm.");

      return;
    }

    // Prevent assigning the same teacher
    // to multiple arms of this class.

    const assignedTeachers = arms.map((arm) => arm.teacher);

    if (new Set(assignedTeachers).size !== assignedTeachers.length) {
      alert("Each arm must have a different class teacher.");

      return;
    }

    // =================================
    // CREATE CLASS OBJECT
    // =================================

    const newClass = {
      id: Date.now(),

      name: name,

      level: level,

      academicSession: "2026/2027",

      arms: arms,

      subjects: Array.from(selectedSubjects),

      totalCapacity: arms.reduce((total, arm) => total + arm.capacity, 0),

      students: 0,

      createdAt: new Date().toISOString(),
    };

    // =================================
    // SAVE TO LOCAL STORAGE
    // =================================

    try {
      const existingClasses = JSON.parse(
        localStorage.getItem("principalClasses") || "[]",
      );

      const duplicate = existingClasses.some(
        (item) =>
          item.name.toLowerCase() === name.toLowerCase() &&
          item.academicSession === newClass.academicSession,
      );

      if (duplicate) {
        alert("This class already exists for this academic session.");

        return;
      }

      existingClasses.push(newClass);

      localStorage.setItem("principalClasses", JSON.stringify(existingClasses));
    } catch (error) {
      console.error("Could not save class:", error);

      alert("Unable to save class. Please try again.");

      return;
    }

    // =================================
    // SUCCESS
    // =================================

    alert("Class created successfully!");

    window.location.href = "academic-setup.html#classes";
  });

  // =====================================
  // MOBILE SIDEBAR
  // =====================================

  function openSidebar() {
    sidebar.classList.add("open");

    sidebarOverlay.classList.add("show");

    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar.classList.remove("open");

    sidebarOverlay.classList.remove("show");

    document.body.style.overflow = "";
  }

  menuToggle.addEventListener("click", openSidebar);

  sidebarOverlay.addEventListener("click", closeSidebar);

  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeSidebar);
  });

  // =====================================
  // LUCIDE ICON INITIALIZATION
  // =====================================

  function refreshIcons() {
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  refreshIcons();
});
