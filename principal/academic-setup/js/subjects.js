document.addEventListener("DOMContentLoaded", () => {
  // ==============================
  // SAMPLE SUBJECT DATA
  // ==============================

  const defaultSubjects = [
    {
      id: 1,
      name: "Mathematics",
      code: "MTH",
      department: "Sciences",
      type: "Core",
      classes: "JSS 1 – SS 3",
      teachers: 6,
    },
    {
      id: 2,
      name: "English Language",
      code: "ENG",
      department: "Languages",
      type: "Core",
      classes: "JSS 1 – SS 3",
      teachers: 7,
    },
    {
      id: 3,
      name: "Biology",
      code: "BIO",
      department: "Sciences",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 3,
    },
    {
      id: 4,
      name: "Chemistry",
      code: "CHM",
      department: "Sciences",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 3,
    },
    {
      id: 5,
      name: "Physics",
      code: "PHY",
      department: "Sciences",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 6,
      name: "Economics",
      code: "ECO",
      department: "Commercial",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 3,
    },
    {
      id: 7,
      name: "Government",
      code: "GOV",
      department: "Arts & Social Sciences",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 8,
      name: "Literature in English",
      code: "LIT",
      department: "Arts & Social Sciences",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 9,
      name: "Civic Education",
      code: "CVE",
      department: "Arts & Social Sciences",
      type: "Core",
      classes: "JSS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 10,
      name: "Computer Studies",
      code: "CMP",
      department: "Vocational & Technical",
      type: "Core",
      classes: "JSS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 11,
      name: "Basic Science",
      code: "BSC",
      department: "Sciences",
      type: "Core",
      classes: "JSS 1 – JSS 3",
      teachers: 3,
    },
    {
      id: 12,
      name: "Basic Technology",
      code: "BTE",
      department: "Vocational & Technical",
      type: "Core",
      classes: "JSS 1 – JSS 3",
      teachers: 2,
    },
    {
      id: 13,
      name: "Social Studies",
      code: "SOS",
      department: "Arts & Social Sciences",
      type: "Core",
      classes: "JSS 1 – JSS 3",
      teachers: 3,
    },
    {
      id: 14,
      name: "Business Studies",
      code: "BST",
      department: "Commercial",
      type: "Core",
      classes: "JSS 1 – JSS 3",
      teachers: 2,
    },
    {
      id: 15,
      name: "Agricultural Science",
      code: "AGR",
      department: "Sciences",
      type: "Elective",
      classes: "JSS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 16,
      name: "Yoruba",
      code: "YOR",
      department: "Languages",
      type: "Elective",
      classes: "JSS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 17,
      name: "French",
      code: "FRE",
      department: "Languages",
      type: "Elective",
      classes: "JSS 1 – SS 3",
      teachers: 1,
    },
    {
      id: 18,
      name: "Physical Education",
      code: "PHE",
      department: "Vocational & Technical",
      type: "Core",
      classes: "JSS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 19,
      name: "Home Economics",
      code: "HEC",
      department: "Vocational & Technical",
      type: "Elective",
      classes: "JSS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 20,
      name: "Technical Drawing",
      code: "TDR",
      department: "Vocational & Technical",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 1,
    },
    {
      id: 21,
      name: "Christian Religious Studies",
      code: "CRS",
      department: "Arts & Social Sciences",
      type: "Elective",
      classes: "JSS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 22,
      name: "Further Mathematics",
      code: "FMT",
      department: "Sciences",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 2,
    },
    {
      id: 23,
      name: "Accounting",
      code: "ACC",
      department: "Commercial",
      type: "Elective",
      classes: "SS 1 – SS 3",
      teachers: 2,
    },
  ];

  let subjects;

  try {
    const saved = localStorage.getItem("mobayoSubjects");
    subjects = saved ? JSON.parse(saved) : defaultSubjects;

    if (!Array.isArray(subjects)) {
      subjects = defaultSubjects;
    }
  } catch (error) {
    subjects = defaultSubjects;
  }

  let currentPage = 1;
  const itemsPerPage = 10;
  let activeType = "all";
  let editingId = null;

  // ==============================
  // DOM ELEMENTS
  // ==============================

  const tableBody = document.getElementById("subjectsTableBody");
  const searchInput = document.getElementById("subjectSearch");
  const departmentFilter = document.getElementById("departmentFilter");
  const filterButtons = document.querySelectorAll(".filter-btn");

  const showingText = document.getElementById("showingText");
  const pageNumbers = document.getElementById("pageNumbers");

  const prevPage = document.getElementById("prevPage");
  const nextPage = document.getElementById("nextPage");

  const emptyState = document.getElementById("emptyState");

  const modal = document.getElementById("subjectModal");
  const subjectForm = document.getElementById("subjectForm");

  const modalTitle = document.getElementById("modalTitle");
  const modalDescription = document.getElementById("modalDescription");
  const saveSubjectBtn = document.getElementById("saveSubjectBtn");

  // ==============================
  // SAVE DATA
  // ==============================

  function saveData() {
    localStorage.setItem("mobayoSubjects", JSON.stringify(subjects));
  }

  // ==============================
  // DEPARTMENT DOT CLASS
  // ==============================

  function getDepartmentClass(department) {
    const departments = {
      Sciences: "dot-sciences",
      Languages: "dot-languages",
      Commercial: "dot-commercial",
      "Arts & Social Sciences": "dot-arts",
      "Vocational & Technical": "dot-vocational",
    };

    return departments[department] || "dot-sciences";
  }

  // ==============================
  // FILTER SUBJECTS
  // ==============================

  function getFilteredSubjects() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const departmentValue = departmentFilter.value;

    return subjects.filter((subject) => {
      const matchesSearch =
        subject.name.toLowerCase().includes(searchValue) ||
        subject.code.toLowerCase().includes(searchValue);

      const matchesDepartment =
        departmentValue === "all" || subject.department === departmentValue;

      const matchesType = activeType === "all" || subject.type === activeType;

      return matchesSearch && matchesDepartment && matchesType;
    });
  }

  // ==============================
  // RENDER SUBJECTS
  // ==============================

  function renderSubjects() {
    const filteredSubjects = getFilteredSubjects();

    const totalItems = filteredSubjects.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (currentPage > totalPages && totalPages > 0) {
      currentPage = totalPages;
    }

    if (totalItems === 0) {
      currentPage = 1;
    }

    const startIndex = (currentPage - 1) * itemsPerPage;

    const paginatedSubjects = filteredSubjects.slice(
      startIndex,
      startIndex + itemsPerPage,
    );

    tableBody.innerHTML = "";

    emptyState.classList.toggle("show", totalItems === 0);

    if (totalItems === 0) {
      showingText.textContent = "Showing 0 subjects";
      renderPagination(0);
      return;
    }

    paginatedSubjects.forEach((subject) => {
      const row = document.createElement("tr");

      const departmentClass = getDepartmentClass(subject.department);

      const typeClass = subject.type === "Core" ? "type-core" : "type-elective";

      row.innerHTML = `
                <td class="subject-name" data-label="Subject">
                    ${escapeHTML(subject.name)}
                </td>

                <td class="subject-code" data-label="Code">
                    ${escapeHTML(subject.code)}
                </td>

                <td data-label="Department">
                    <span class="department-cell">
                        <span class="department-dot ${departmentClass}"></span>
                        ${escapeHTML(subject.department)}
                    </span>
                </td>

                <td data-label="Type">
                    <span class="type-badge ${typeClass}">
                        ${escapeHTML(subject.type)}
                    </span>
                </td>

                <td data-label="Classes">
                    ${escapeHTML(subject.classes || "—")}
                </td>

                <td data-label="Teachers">
                    ${Number(subject.teachers) || 0}
                </td>

                <td data-label="Actions">
                    <button class="edit-btn" data-id="${subject.id}">
                        ✏ Edit
                    </button>
                </td>
            `;

      tableBody.appendChild(row);
    });

    const showingFrom = startIndex + 1;
    const showingTo = Math.min(startIndex + itemsPerPage, totalItems);

    showingText.textContent = `Showing ${showingFrom}–${showingTo} of ${totalItems} subjects`;

    renderPagination(totalPages);
  }

  // ==============================
  // ESCAPE HTML
  // ==============================

  function escapeHTML(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[character],
    );
  }

  // ==============================
  // PAGINATION
  // ==============================

  function renderPagination(totalPages) {
    pageNumbers.innerHTML = "";

    prevPage.disabled = currentPage === 1;
    nextPage.disabled = currentPage === totalPages || totalPages === 0;

    for (let i = 1; i <= totalPages; i++) {
      const button = document.createElement("button");

      button.className = `page-btn ${i === currentPage ? "active" : ""}`;

      button.textContent = i;

      button.addEventListener("click", () => {
        currentPage = i;
        renderSubjects();
      });

      pageNumbers.appendChild(button);
    }
  }

  prevPage.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderSubjects();
    }
  });

  nextPage.addEventListener("click", () => {
    const totalPages = Math.ceil(getFilteredSubjects().length / itemsPerPage);

    if (currentPage < totalPages) {
      currentPage++;
      renderSubjects();
    }
  });

  // ==============================
  // SEARCH
  // ==============================

  searchInput.addEventListener("input", () => {
    currentPage = 1;
    renderSubjects();
  });

  // ==============================
  // DEPARTMENT FILTER
  // ==============================

  departmentFilter.addEventListener("change", () => {
    currentPage = 1;
    renderSubjects();
  });

  // ==============================
  // TYPE FILTERS
  // ==============================

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));

      button.classList.add("active");

      activeType = button.dataset.type;

      currentPage = 1;
      renderSubjects();
    });
  });

  // ==============================
  // OPEN MODAL
  // ==============================

  function openModal(subject = null) {
    modal.classList.add("show");
    document.body.style.overflow = "hidden";

    subjectForm.reset();

    if (subject) {
      editingId = subject.id;

      modalTitle.textContent = "Edit Subject";
      modalDescription.textContent =
        "Update the subject's academic information.";

      saveSubjectBtn.textContent = "Save Changes";

      document.getElementById("subjectName").value = subject.name;
      document.getElementById("subjectCode").value = subject.code;
      document.getElementById("subjectDepartment").value = subject.department;
      document.getElementById("subjectType").value = subject.type;
      document.getElementById("subjectClasses").value = subject.classes;
    } else {
      editingId = null;

      modalTitle.textContent = "Add Subject";
      modalDescription.textContent =
        "Add a new subject to the school's academic structure.";

      saveSubjectBtn.textContent = "Save Subject";
    }
  }

  function closeModal() {
    modal.classList.remove("show");
    document.body.style.overflow = "";
    editingId = null;
  }

  document.getElementById("openAddModal").addEventListener("click", () => {
    openModal();
  });

  document.getElementById("closeModal").addEventListener("click", closeModal);

  document.getElementById("cancelModal").addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("show")) {
      closeModal();
    }
  });

  // ==============================
  // EDIT SUBJECT
  // ==============================

  tableBody.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-btn");

    if (!editButton) return;

    const id = Number(editButton.dataset.id);

    const subject = subjects.find((item) => item.id === id);

    if (subject) {
      openModal(subject);
    }
  });

  // ==============================
  // ADD / UPDATE SUBJECT
  // ==============================

  subjectForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("subjectName").value.trim();
    const code = document
      .getElementById("subjectCode")
      .value.trim()
      .toUpperCase();
    const department = document.getElementById("subjectDepartment").value;
    const type = document.getElementById("subjectType").value;
    const classes =
      document.getElementById("subjectClasses").value.trim() || "—";

    if (!name || !code || !department || !type) {
      alert("Please complete all required fields.");
      return;
    }

    // Check for duplicate subject codes
    const duplicate = subjects.find(
      (subject) =>
        subject.code.toLowerCase() === code.toLowerCase() &&
        subject.id !== editingId,
    );

    if (duplicate) {
      alert("This subject code already exists.");
      return;
    }

    if (editingId !== null) {
      const index = subjects.findIndex((subject) => subject.id === editingId);

      if (index !== -1) {
        subjects[index] = {
          ...subjects[index],
          name,
          code,
          department,
          type,
          classes,
        };
      }
    } else {
      const newSubject = {
        id: Date.now(),
        name,
        code,
        department,
        type,
        classes,
        teachers: 0,
      };

      subjects.push(newSubject);
    }

    saveData();

    // Reset filters so the saved subject is visible
    searchInput.value = "";
    departmentFilter.value = "all";

    activeType = "all";

    filterButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.type === "all");
    });

    currentPage = 1;

    renderSubjects();
    closeModal();

    alert(
      editingId === null
        ? "Subject added successfully!"
        : "Subject updated successfully!",
    );
  });

  // ==============================
  // MOBILE SIDEBAR
  // ==============================

  const sidebar = document.getElementById("sidebar");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");

  mobileMenuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", (event) => {
    if (
      window.innerWidth <= 700 &&
      !sidebar.contains(event.target) &&
      !mobileMenuBtn.contains(event.target)
    ) {
      sidebar.classList.remove("open");
    }
  });

  // ==============================
  // INITIALIZE PAGE
  // ==============================

  renderSubjects();
});
