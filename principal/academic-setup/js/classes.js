document.addEventListener("DOMContentLoaded", () => {
  // INITIAL CLASS DATA
  let classes = [
    {
      id: 1,
      name: "JSS 1",
      level: "Junior",
      arms: 3,
      teacher: "Mrs. Eze Chinyere",
      extraTeachers: 2,
      subjects: 14,
      students: 142,
    },
    {
      id: 2,
      name: "JSS 2",
      level: "Junior",
      arms: 3,
      teacher: "Mr. Okafor Emeka",
      extraTeachers: 2,
      subjects: 14,
      students: 136,
    },
    {
      id: 3,
      name: "JSS 3",
      level: "Junior",
      arms: 3,
      teacher: "Mrs. Osei Abena",
      extraTeachers: 2,
      subjects: 14,
      students: 128,
    },
    {
      id: 4,
      name: "SS 1",
      level: "Senior",
      arms: 3,
      teacher: "Mr. Bamidele Ayo",
      extraTeachers: 2,
      subjects: 12,
      students: 118,
    },
    {
      id: 5,
      name: "SS 2",
      level: "Senior",
      arms: 3,
      teacher: "Mrs. Nwankwo Chika",
      extraTeachers: 2,
      subjects: 12,
      students: 104,
    },
    {
      id: 6,
      name: "SS 3",
      level: "Senior",
      arms: 3,
      teacher: "Dr. Chukwu Emeka",
      extraTeachers: 2,
      subjects: 12,
      students: 96,
    },
  ];

  // ELEMENTS
  const tableBody = document.getElementById("classesTableBody");
  const searchInput = document.getElementById("classSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const sessionSelect = document.getElementById("sessionSelect");

  const classModal = document.getElementById("classModal");
  const classForm = document.getElementById("classForm");

  const addClassBtn = document.getElementById("addClassBtn");
  const closeModal = document.getElementById("closeModal");
  const cancelModal = document.getElementById("cancelModal");

  const modalTitle = document.getElementById("modalTitle");
  const className = document.getElementById("className");
  const classLevel = document.getElementById("classLevel");
  const classArms = document.getElementById("classArms");
  const classTeacher = document.getElementById("classTeacher");

  const emptyState = document.getElementById("emptyState");
  const classSummary = document.getElementById("classSummary");

  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const sidebar = document.getElementById("sidebar");

  let selectedLevel = "all";
  let editingId = null;

  // HTML ESCAPING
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

  // GENERATE CLASS ARMS
  function generateArms(number) {
    return Array.from({ length: number }, (_, index) => {
      const letter = String.fromCharCode(65 + index);

      return `
                <span class="arm-badge">${letter}</span>
            `;
    }).join("");
  }

  // DISPLAY CLASSES
  function renderClasses() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredClasses = classes.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm) ||
        item.teacher.toLowerCase().includes(searchTerm);

      const matchesLevel =
        selectedLevel === "all" || item.level === selectedLevel;

      return matchesSearch && matchesLevel;
    });

    tableBody.innerHTML = filteredClasses
      .map((item) => {
        const levelClass = item.level === "Junior" ? "junior" : "senior";

        return `
                <tr>
                    <td>${escapeHTML(item.name)}</td>

                    <td>
                        <span class="level-badge ${levelClass}">
                            ${item.level}
                        </span>
                    </td>

                    <td>
                        <div class="arms-list">
                            ${generateArms(item.arms)}
                        </div>
                    </td>

                    <td>
                        <span class="teacher-name">
                            ${escapeHTML(item.teacher)}
                        </span>
                        <span class="teacher-extra">
                            +${item.extraTeachers}
                        </span>
                    </td>

                    <td>${item.subjects}</td>

                    <td>${item.students}</td>

                    <td>
                        <button class="edit-btn"
                                data-edit="${item.id}">
                            ✏️ Edit
                        </button>
                    </td>
                </tr>
            `;
      })
      .join("");

    // EMPTY STATE
    emptyState.hidden = filteredClasses.length !== 0;

    // UPDATE SUMMARY
    const totalArms = filteredClasses.reduce(
      (total, item) => total + item.arms,
      0,
    );

    const totalStudents = filteredClasses.reduce(
      (total, item) => total + item.students,
      0,
    );

    classSummary.textContent = `Showing ${filteredClasses.length} classes • ${totalArms} arms • ${totalStudents} students`;
  }

  // FILTER BY SEARCH
  searchInput.addEventListener("input", renderClasses);

  // FILTER BY LEVEL
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));

      button.classList.add("active");

      selectedLevel = button.dataset.level;

      renderClasses();
    });
  });

  // ACADEMIC SESSION SELECTION
  sessionSelect.addEventListener("change", () => {
    // The selected session is ready for backend integration.
    console.log("Selected academic session:", sessionSelect.value);
  });

  // OPEN MODAL
  function openModal(item = null) {
    classForm.reset();

    editingId = item ? item.id : null;

    if (item) {
      modalTitle.textContent = "Edit Class";

      className.value = item.name;
      classLevel.value = item.level;
      classArms.value = item.arms;
      classTeacher.value = item.teacher;
    } else {
      modalTitle.textContent = "Add Class";

      classArms.value = 3;
    }

    classModal.classList.add("show");

    document.body.style.overflow = "hidden";

    className.focus();
  }

  // CLOSE MODAL
  function hideModal() {
    classModal.classList.remove("show");

    document.body.style.overflow = "";

    editingId = null;
  }

  addClassBtn.addEventListener("click", () => {
    openModal();
  });

  closeModal.addEventListener("click", hideModal);

  cancelModal.addEventListener("click", hideModal);

  classModal.addEventListener("click", (event) => {
    if (event.target === classModal) {
      hideModal();
    }
  });

  // EDIT CLASS
  tableBody.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit]");

    if (!editButton) return;

    const id = Number(editButton.dataset.edit);

    const selectedClass = classes.find((item) => item.id === id);

    if (selectedClass) {
      openModal(selectedClass);
    }
  });

  // ADD OR UPDATE CLASS
  classForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = className.value.trim();
    const level = classLevel.value;
    const arms = Number(classArms.value);
    const teacher = classTeacher.value.trim();

    if (!name || !Number.isInteger(arms) || arms < 1 || arms > 20) {
      alert("Please enter valid class details.");
      return;
    }

    // Prevent duplicate class names
    const duplicate = classes.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() && item.id !== editingId,
    );

    if (duplicate) {
      alert("This class already exists.");
      return;
    }

    if (editingId !== null) {
      // UPDATE EXISTING CLASS
      const index = classes.findIndex((item) => item.id === editingId);

      if (index !== -1) {
        classes[index].name = name;
        classes[index].level = level;
        classes[index].arms = arms;
        classes[index].teacher = teacher || "Unassigned";
      }
    } else {
      // CREATE NEW CLASS
      const newClass = {
        id: Date.now(),
        name,
        level,
        arms,
        teacher: teacher || "Unassigned",
        extraTeachers: 0,
        subjects: level === "Junior" ? 14 : 12,
        students: 0,
      };

      classes.push(newClass);
    }

    renderClasses();

    hideModal();
  });

  // MOBILE SIDEBAR
  mobileMenuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  // CLOSE MOBILE SIDEBAR WHEN A LINK IS CLICKED
  sidebar.querySelectorAll(".nav-link, .logout-link").forEach((link) => {
    link.addEventListener("click", () => {
      sidebar.classList.remove("open");
    });
  });

  // INITIAL RENDER
  renderClasses();
});
