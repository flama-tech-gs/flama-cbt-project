document.addEventListener("DOMContentLoaded", () => {
  // =========================================
  // ELEMENTS
  // =========================================

  const form = document.getElementById("addSubjectForm");

  const classOptions = document.getElementById("classOptions");
  const selectAllClasses = document.getElementById("selectAllClasses");

  const teacherSearch = document.getElementById("teacherSearch");
  const teacherTableBody = document.getElementById("teacherTableBody");

  const selectedCount = document.getElementById("selectedCount");
  const noTeachers = document.getElementById("noTeachers");

  const cancelButton = document.getElementById("cancelButton");
  const toast = document.getElementById("toast");

  const typeCards = document.querySelectorAll(".type-card");

  // =========================================
  // TOAST NOTIFICATION
  // =========================================

  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  // =========================================
  // SUBJECT TYPE SELECTION
  // =========================================

  typeCards.forEach((card) => {
    card.addEventListener("click", () => {
      typeCards.forEach((item) => {
        item.classList.remove("selected");
      });

      card.classList.add("selected");

      const radio = card.querySelector('input[type="radio"]');

      if (radio) {
        radio.checked = true;
      }
    });
  });

  // =========================================
  // CLASS SELECTION
  // =========================================

  function updateClassChips() {
    const chips = classOptions.querySelectorAll(".class-chip");

    chips.forEach((chip) => {
      const checkbox = chip.querySelector('input[type="checkbox"]');

      if (!checkbox) return;

      chip.classList.toggle("selected", checkbox.checked);
    });

    updateSelectAllButton();
  }

  function updateSelectAllButton() {
    const checkboxes = classOptions.querySelectorAll('input[type="checkbox"]');

    const allSelected = [...checkboxes].every((checkbox) => checkbox.checked);

    selectAllClasses.textContent = allSelected ? "Deselect all" : "Select all";
  }

  classOptions.addEventListener("change", updateClassChips);

  // =========================================
  // SELECT ALL CLASSES
  // =========================================

  selectAllClasses.addEventListener("click", () => {
    const checkboxes = classOptions.querySelectorAll('input[type="checkbox"]');

    const allSelected = [...checkboxes].every((checkbox) => checkbox.checked);

    checkboxes.forEach((checkbox) => {
      checkbox.checked = !allSelected;
    });

    updateClassChips();
  });

  // =========================================
  // TEACHER SELECTION
  // =========================================

  function updateTeacherSelection() {
    const rows = teacherTableBody.querySelectorAll("tr");

    let count = 0;

    rows.forEach((row) => {
      const checkbox = row.querySelector(".teacher-checkbox");

      if (!checkbox) return;

      const status = row.querySelector(".teacher-status");

      if (checkbox.checked) {
        count++;

        row.classList.add("selected-row");

        if (status) {
          status.textContent = "Will be added";
        }
      } else {
        row.classList.remove("selected-row");

        if (status) {
          status.textContent = "";
        }
      }
    });

    selectedCount.textContent = `Selected (${count})`;
  }

  teacherTableBody.addEventListener("change", (event) => {
    if (event.target.classList.contains("teacher-checkbox")) {
      updateTeacherSelection();
    }
  });

  // =========================================
  // TEACHER SEARCH
  // =========================================

  teacherSearch.addEventListener("input", () => {
    const searchValue = teacherSearch.value.toLowerCase().trim();

    const rows = teacherTableBody.querySelectorAll("tr");

    let visibleCount = 0;

    rows.forEach((row) => {
      const rowText = row.textContent.toLowerCase();

      const matches = rowText.includes(searchValue);

      row.style.display = matches ? "" : "none";

      if (matches) {
        visibleCount++;
      }
    });

    noTeachers.style.display = visibleCount === 0 ? "block" : "none";
  });

  // =========================================
  // CANCEL BUTTON
  // =========================================

  cancelButton.addEventListener("click", () => {
    window.location.href = "academic-setup.html";
  });

  // =========================================
  // SAVE SUBJECT
  // =========================================

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const subjectName = document.getElementById("subjectName").value.trim();

    const subjectCode = document.getElementById("subjectCode").value.trim();

    const department = document.getElementById("department").value;

    const selectedType = document.querySelector(
      'input[name="subjectType"]:checked',
    );

    const subjectType = selectedType ? selectedType.value : "";

    // SELECTED CLASSES
    const selectedClasses = [
      ...classOptions.querySelectorAll('input[type="checkbox"]:checked'),
    ].map((input) => input.value);

    // SELECTED TEACHERS
    const selectedTeachers = [
      ...teacherTableBody.querySelectorAll(".teacher-checkbox:checked"),
    ].map((checkbox) => {
      const row = checkbox.closest("tr");

      return row.cells[1].textContent.trim();
    });

    // =========================================
    // VALIDATION
    // =========================================

    if (!subjectName || !subjectCode || !department || !subjectType) {
      showToast("Please complete all subject details.");
      return;
    }

    if (selectedClasses.length === 0) {
      showToast("Please select at least one class.");
      return;
    }

    if (selectedTeachers.length === 0) {
      showToast("Please assign at least one teacher.");
      return;
    }

    // =========================================
    // SUBJECT DATA
    // =========================================

    const subjectData = {
      id: Date.now(),

      name: subjectName,

      code: subjectCode.toUpperCase(),

      department: department,

      type: subjectType,

      classes: selectedClasses,

      teachers: selectedTeachers,

      createdAt: new Date().toISOString(),
    };

    // =========================================
    // SAVE TO LOCAL STORAGE
    // =========================================

    try {
      const savedSubjects = JSON.parse(
        localStorage.getItem("academicSubjects") || "[]",
      );

      if (!Array.isArray(savedSubjects)) {
        throw new Error("Invalid subject storage.");
      }

      // Prevent duplicate subject codes
      const duplicateCode = savedSubjects.some(
        (subject) => subject.code?.toUpperCase() === subjectData.code,
      );

      if (duplicateCode) {
        showToast("This subject code already exists.");
        return;
      }

      savedSubjects.push(subjectData);

      localStorage.setItem("academicSubjects", JSON.stringify(savedSubjects));

      showToast("Subject saved successfully!");

      // Redirect to Subjects tab
      setTimeout(() => {
        window.location.href = "academic-setup.html?tab=subjects";
      }, 1200);
    } catch (error) {
      console.error("Error saving subject:", error);

      showToast("Unable to save subject. Please try again.");
    }
  });

  // =========================================
  // INITIALIZE
  // =========================================

  updateClassChips();

  updateTeacherSelection();

  // Initialize Lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }
});
