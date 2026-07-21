const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const editCvBtn = document.getElementById("editCvBtn");
const saveCvBtn = document.getElementById("saveCvBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const editToolbar = document.getElementById("editToolbar");
const toast = document.getElementById("toast");

let cvData = null;
let editBackup = null;
let isEditMode = false;
let typingTimer = null;

const savedTheme = localStorage.getItem("cv-theme");
if (savedTheme === "dark") {
  body.classList.add("dark");
  themeToggle.textContent = "Mode Terang";
}

themeToggle.addEventListener("click", function () {
  body.classList.toggle("dark");
  const isDark = body.classList.contains("dark");
  themeToggle.textContent = isDark ? "Mode Terang" : "Mode Gelap";
  localStorage.setItem("cv-theme", isDark ? "dark" : "light");
});

const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

revealElements.forEach(function (el) {
  revealObserver.observe(el);
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message, type) {
  toast.textContent = message;
  toast.className = "toast show " + (type || "success");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(function () {
    toast.className = "toast";
  }, 3200);
}

function startTypingEffect(name) {
  const typingName = document.getElementById("typingName");
  if (!typingName) return;

  clearTimeout(typingTimer);
  typingName.dataset.text = name || "";
  typingName.textContent = name || "";

  if (isEditMode || !name) return;

  let charIndex = 0;
  let isDeleting = false;
  const fullText = name;
  const typeSpeed = 95;
  const deleteSpeed = 60;
  const pauseAfterType = 1200;
  const pauseAfterDelete = 400;

  function typingLoop() {
    typingName.textContent = fullText.slice(0, charIndex);

    if (!isDeleting && charIndex < fullText.length) {
      charIndex += 1;
      typingTimer = setTimeout(typingLoop, typeSpeed);
      return;
    }

    if (!isDeleting && charIndex === fullText.length) {
      isDeleting = true;
      typingTimer = setTimeout(typingLoop, pauseAfterType);
      return;
    }

    if (isDeleting && charIndex > 0) {
      charIndex -= 1;
      typingTimer = setTimeout(typingLoop, deleteSpeed);
      return;
    }

    isDeleting = false;
    typingTimer = setTimeout(typingLoop, pauseAfterDelete);
  }

  typingName.textContent = "";
  typingTimer = setTimeout(typingLoop, 350);
}

function renderTimelineItems(containerId, items, fields) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = items.map(function (item, index) {
    if (isEditMode) {
      return (
        '<article class="item edit-item" data-index="' + index + '">' +
          fields.map(function (field) {
            const tag = field.multiline ? "textarea" : "input";
            const value = escapeHtml(item[field.key] || "");
            const attrs =
              tag === "textarea"
                ? ' rows="3">' + value + "</textarea>"
                : ' type="text" value="' + value + '">';
            return (
              '<label class="field-label">' + field.label +
              "<" + tag + ' data-field="' + field.key + '" class="edit-input"' + attrs + "</label>"
            );
          }).join("") +
          '<button type="button" class="btn btn-danger btn-small remove-item">Hapus</button>' +
        "</article>"
      );
    }

    if (fields.length === 1) {
      return '<article class="item"><p>' + escapeHtml(item[fields[0].key]) + "</p></article>";
    }

    return (
      '<article class="item">' +
        "<h3>" + escapeHtml(item.title) + "</h3>" +
        (item.period ? '<p class="meta">' + escapeHtml(item.period) + "</p>" : "") +
        "<p>" + escapeHtml(item.description || item.title) + "</p>" +
      "</article>"
    );
  }).join("");

  if (isEditMode) {
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-outline btn-small add-item";
    addBtn.dataset.target = containerId;
    addBtn.textContent = "+ Tambah Item";
    container.appendChild(addBtn);
  }
}

function renderSkills(skills) {
  const container = document.getElementById("skillsSection");
  if (!container) return;

  const groups = [
    { key: "tools", label: "Tools & Produktivitas" },
    { key: "programming", label: "Programming" },
    { key: "frameworks", label: "Framework & Library" }
  ];

  container.innerHTML = groups.map(function (group, groupIndex) {
    const items = skills[group.key] || [];

    if (isEditMode) {
      return (
        '<div class="skills-group edit-item" data-group="' + group.key + '">' +
          '<label class="field-label">' + group.label +
          '<textarea data-field="skills-' + group.key + '" class="edit-input" rows="2">' +
            escapeHtml(items.join(", ")) +
          "</textarea></label>" +
        "</div>"
      );
    }

    return (
      '<div class="skills-group">' +
        '<p class="meta' + (groupIndex > 0 ? " skills-gap" : "") + '">' + group.label + "</p>" +
        '<ul class="skills">' +
          items.map(function (skill) {
            return "<li>" + escapeHtml(skill) + "</li>";
          }).join("") +
        "</ul>" +
      "</div>"
    );
  }).join("");
}

function renderProfile(profile) {
  document.getElementById("profilePhoto").src = profile.photo || "img/profil.jpg";
  document.getElementById("profilePhoto").alt = "Foto Profil " + profile.name;
  document.title = "CV " + profile.name;
  startTypingEffect(profile.name);

  const contactList = document.getElementById("contactList");

  if (isEditMode) {
    const taglineField = document.getElementById("profileTagline");
    if (taglineField && taglineField.tagName === "P") {
      taglineField.outerHTML =
        '<label class="field-label tagline">Tagline' +
        '<input id="profileTagline" type="text" class="edit-input" value="' + escapeHtml(profile.tagline) + '">' +
        "</label>";
    } else if (taglineField) {
      taglineField.value = profile.tagline;
    }

    contactList.innerHTML =
      '<li><label class="field-label">Email<input data-field="email" class="edit-input" type="email" value="' + escapeHtml(profile.email) + '"></label></li>' +
      '<li><label class="field-label">Telepon<input data-field="phone" class="edit-input" type="text" value="' + escapeHtml(profile.phone) + '"></label></li>' +
      '<li><label class="field-label">Lokasi<input data-field="location" class="edit-input" type="text" value="' + escapeHtml(profile.location) + '"></label></li>' +
      '<li><label class="field-label">LinkedIn<input data-field="linkedin" class="edit-input" type="url" value="' + escapeHtml(profile.linkedin) + '"></label></li>' +
      '<li><label class="field-label">URL Foto<input data-field="photo" class="edit-input" type="text" value="' + escapeHtml(profile.photo) + '"></label></li>' +
      '<li><label class="field-label">Nama<input data-field="name" class="edit-input" type="text" value="' + escapeHtml(profile.name) + '"></label></li>';
    return;
  }

  const existingTagline = document.getElementById("profileTagline");
  if (existingTagline && existingTagline.tagName !== "P") {
    existingTagline.closest("label")?.replaceWith(
      Object.assign(document.createElement("p"), {
        id: "profileTagline",
        className: "tagline",
        textContent: profile.tagline
      })
    );
  } else if (existingTagline) {
    existingTagline.textContent = profile.tagline;
  }

  contactList.innerHTML =
    '<li><a class="chip" href="mailto:' + escapeHtml(profile.email) + '">Email</a></li>' +
    '<li><a class="chip" href="tel:' + escapeHtml(profile.phone) + '">Telepon</a></li>' +
    '<li><span class="chip">' + escapeHtml(profile.location) + "</span></li>" +
    '<li><a class="chip" href="' + escapeHtml(profile.linkedin) + '" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>';
}

function renderCv(data) {
  cvData = data;
  renderProfile(data.profile);
  renderTimelineItems("educationList", data.education, [
    { key: "title", label: "Institusi" },
    { key: "period", label: "Periode" },
    { key: "description", label: "Deskripsi", multiline: true }
  ]);
  renderTimelineItems("experienceList", data.experience, [
    { key: "title", label: "Posisi / Instansi" },
    { key: "period", label: "Periode" },
    { key: "description", label: "Deskripsi", multiline: true }
  ]);
  renderTimelineItems("projectsList", data.projects, [
    { key: "title", label: "Nama Proyek" },
    { key: "description", label: "Deskripsi", multiline: true }
  ]);
  renderSkills(data.skills);
  renderTimelineItems("certificationsList", data.certifications.map(function (text) {
    return { title: text };
  }), [{ key: "title", label: "Sertifikasi", multiline: true }]);

  const footerEl = document.getElementById("footerText");
  if (isEditMode) {
    if (footerEl.tagName === "P") {
      footerEl.innerHTML =
        '<label class="field-label">Footer' +
        '<input id="footerInput" class="edit-input" type="text" value="' + escapeHtml(data.footer) + '">' +
        "</label>";
    } else {
      document.getElementById("footerInput").value = data.footer;
    }
  } else {
    footerEl.innerHTML = "";
    footerEl.textContent = data.footer;
  }
}

function collectFormData() {
  const profile = {
    name: document.querySelector('[data-field="name"]')?.value.trim() || cvData.profile.name,
    tagline: document.getElementById("profileTagline")?.value.trim() || cvData.profile.tagline,
    photo: document.querySelector('[data-field="photo"]')?.value.trim() || cvData.profile.photo,
    email: document.querySelector('[data-field="email"]')?.value.trim() || cvData.profile.email,
    phone: document.querySelector('[data-field="phone"]')?.value.trim() || cvData.profile.phone,
    location: document.querySelector('[data-field="location"]')?.value.trim() || cvData.profile.location,
    linkedin: document.querySelector('[data-field="linkedin"]')?.value.trim() || cvData.profile.linkedin
  };

  function collectItems(containerId, keys) {
    return Array.from(document.querySelectorAll("#" + containerId + " .edit-item")).map(function (item) {
      const result = {};
      keys.forEach(function (key) {
        const input = item.querySelector('[data-field="' + key + '"]');
        result[key] = input ? input.value.trim() : "";
      });
      return result;
    }).filter(function (item) {
      return Object.values(item).some(Boolean);
    });
  }

  function collectSkillsField(key) {
    const input = document.querySelector('[data-field="skills-' + key + '"]');
    if (!input) return cvData.skills[key] || [];
    return input.value
      .split(",")
      .map(function (item) { return item.trim(); })
      .filter(Boolean);
  }

  return {
    profile: profile,
    education: collectItems("educationList", ["title", "period", "description"]),
    experience: collectItems("experienceList", ["title", "period", "description"]),
    projects: collectItems("projectsList", ["title", "description"]),
    skills: {
      tools: collectSkillsField("tools"),
      programming: collectSkillsField("programming"),
      frameworks: collectSkillsField("frameworks")
    },
    certifications: collectItems("certificationsList", ["title"]).map(function (item) {
      return item.title;
    }),
    footer: document.getElementById("footerInput")?.value.trim() || cvData.footer
  };
}

function setEditMode(enabled) {
  isEditMode = enabled;
  body.classList.toggle("edit-mode", enabled);
  editToolbar.classList.toggle("hidden", !enabled);
  editCvBtn.classList.toggle("hidden", enabled);
  renderCv(enabled ? (editBackup || cvData) : cvData);
}

editCvBtn.addEventListener("click", function () {
  editBackup = JSON.parse(JSON.stringify(cvData));
  setEditMode(true);
});

cancelEditBtn.addEventListener("click", function () {
  cvData = editBackup;
  editBackup = null;
  setEditMode(false);
});

saveCvBtn.addEventListener("click", async function () {
  const payload = collectFormData();

  saveCvBtn.disabled = true;
  saveCvBtn.textContent = "Menyimpan...";

  try {
    const response = await fetch("/api/cv", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Gagal menyimpan CV.");
    }

    cvData = result.data;
    editBackup = null;
    setEditMode(false);
    showToast("CV berhasil disimpan ke database.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    saveCvBtn.disabled = false;
    saveCvBtn.textContent = "Simpan ke Database";
  }
});

document.addEventListener("click", function (event) {
  if (event.target.classList.contains("remove-item")) {
    event.target.closest(".edit-item")?.remove();
  }

  if (event.target.classList.contains("add-item")) {
    const targetId = event.target.dataset.target;
    cvData = collectFormData();

    const emptyItem = targetId === "certificationsList"
      ? { title: "" }
      : targetId === "projectsList"
        ? { title: "", description: "" }
        : { title: "", period: "", description: "" };

    if (targetId === "educationList") {
      cvData.education.push(emptyItem);
      renderTimelineItems("educationList", cvData.education, [
        { key: "title", label: "Institusi" },
        { key: "period", label: "Periode" },
        { key: "description", label: "Deskripsi", multiline: true }
      ]);
    } else if (targetId === "experienceList") {
      cvData.experience.push(emptyItem);
      renderTimelineItems("experienceList", cvData.experience, [
        { key: "title", label: "Posisi / Instansi" },
        { key: "period", label: "Periode" },
        { key: "description", label: "Deskripsi", multiline: true }
      ]);
    } else if (targetId === "projectsList") {
      cvData.projects.push(emptyItem);
      renderTimelineItems("projectsList", cvData.projects, [
        { key: "title", label: "Nama Proyek" },
        { key: "description", label: "Deskripsi", multiline: true }
      ]);
    } else if (targetId === "certificationsList") {
      cvData.certifications.push("");
      renderTimelineItems("certificationsList", cvData.certifications.map(function (text) {
        return { title: text };
      }), [{ key: "title", label: "Sertifikasi", multiline: true }]);
    }
  }
});

async function loadCv() {
  try {
    const response = await fetch("/api/cv");
    if (!response.ok) {
      throw new Error("Gagal memuat data CV.");
    }
    const data = await response.json();
    renderCv(data);
  } catch (error) {
    showToast(error.message, "error");
  }
}

loadCv();
