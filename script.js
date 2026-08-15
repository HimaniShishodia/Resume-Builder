/* 1. STATE  */

// The list of skills offered as ready-made tags.
// Users can also add their own custom skills through the text input.
const SUGGESTED_SKILLS = [
  "HTML", "CSS", "JavaScript", "React", "Node.js",
  "MongoDB", "Express", "Git", "Python", "SQL",
  "UI/UX Design", "Communication", "Problem Solving", "Teamwork"
];

// Central place that holds everything the user has entered.
// The preview and the progress bar are both derived from this object.
const state = {
  skills: new Set(),          // selected skill names
  education: [],              // array of { id, degree, institution, year }
  experience: [],             // array of { id, jobTitle, company, duration, description }
  projects: []                // array of { id, title, tech, description, link }
};

// Simple incrementing counter used to generate unique ids for dynamic entries.
let entryIdCounter = 0;
function nextId() {
  entryIdCounter += 1;
  return "entry-" + entryIdCounter;
}

/*  2. DOM REFERENCES  */

const form = document.getElementById("resumeForm");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const summaryInput = document.getElementById("summary");

const skillTagsContainer = document.getElementById("skillTags");
const customSkillInput = document.getElementById("customSkillInput");
const addCustomSkillBtn = document.getElementById("addCustomSkillBtn");

const educationList = document.getElementById("educationList");
const addEducationBtn = document.getElementById("addEducationBtn");

const experienceList = document.getElementById("experienceList");
const addExperienceBtn = document.getElementById("addExperienceBtn");

const projectList = document.getElementById("projectList");
const addProjectBtn = document.getElementById("addProjectBtn");

const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");
const progressBar = document.getElementById("progressBar");

const emptyState = document.getElementById("emptyState");
const resumeContent = document.getElementById("resumeContent");
const rvName = document.getElementById("rvName");
const rvContact = document.getElementById("rvContact");

const rvSummarySection = document.getElementById("rvSummarySection");
const rvSummary = document.getElementById("rvSummary");

const rvSkillsSection = document.getElementById("rvSkillsSection");
const rvSkills = document.getElementById("rvSkills");

const rvEducationSection = document.getElementById("rvEducationSection");
const rvEducation = document.getElementById("rvEducation");

const rvExperienceSection = document.getElementById("rvExperienceSection");
const rvExperience = document.getElementById("rvExperience");

const rvProjectsSection = document.getElementById("rvProjectsSection");
const rvProjects = document.getElementById("rvProjects");

/*  3. INIT  */

function init() {
  renderSkillTags();

  // Start with one blank education, experience, and project entry
  // so the form doesn't feel empty on first load.
  addEducation();
  addExperience();
  addProject();

  attachStaticListeners();
  updatePreview();
  updateProgress();
}

function attachStaticListeners() {
  // Any change to the basic text fields should refresh the preview + progress.
  [fullNameInput, emailInput, phoneInput, summaryInput].forEach((input) => {
    input.addEventListener("input", () => {
      updatePreview();
      updateProgress();
    });
  });

  addEducationBtn.addEventListener("click", () => addEducation());
  addExperienceBtn.addEventListener("click", () => addExperience());
  addProjectBtn.addEventListener("click", () => addProject());

  addCustomSkillBtn.addEventListener("click", addCustomSkill);
  customSkillInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCustomSkill();
    }
  });

  clearBtn.addEventListener("click", clearForm);
  downloadBtn.addEventListener("click", () => window.print());

  // Prevent accidental native form submission (e.g. pressing Enter in a field).
  form.addEventListener("submit", (e) => e.preventDefault());
}

document.addEventListener("DOMContentLoaded", init);

/* 4. SKILLS  */

function renderSkillTags() {
  skillTagsContainer.innerHTML = "";
  SUGGESTED_SKILLS.forEach((skill) => {
    skillTagsContainer.appendChild(createSkillTagButton(skill));
  });
}

function createSkillTagButton(skillName) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "skill-tag";
  btn.textContent = skillName;
  btn.setAttribute("aria-pressed", "false");
  btn.dataset.skill = skillName;

  btn.addEventListener("click", () => toggleSkill(skillName, btn));
  return btn;
}

function toggleSkill(skillName, btnEl) {
  if (state.skills.has(skillName)) {
    state.skills.delete(skillName);
    btnEl.classList.remove("is-selected");
    btnEl.setAttribute("aria-pressed", "false");
  } else {
    state.skills.add(skillName);
    btnEl.classList.add("is-selected");
    btnEl.setAttribute("aria-pressed", "true");
  }
  updatePreview();
  updateProgress();
}

function addCustomSkill() {
  const value = customSkillInput.value.trim();
  if (!value) return;

  // Avoid duplicating a skill that's already selected.
  if (!state.skills.has(value)) {
    state.skills.add(value);

    // Only create a new tag button if this skill isn't already shown
    // (a suggested skill the user re-types would already have a button).
    const existingBtn = [...skillTagsContainer.children].find(
      (btn) => btn.dataset.skill.toLowerCase() === value.toLowerCase()
    );
    if (existingBtn) {
      existingBtn.classList.add("is-selected");
      existingBtn.setAttribute("aria-pressed", "true");
    } else {
      const newBtn = createSkillTagButton(value);
      newBtn.classList.add("is-selected");
      newBtn.setAttribute("aria-pressed", "true");
      skillTagsContainer.appendChild(newBtn);
    }
  }

  customSkillInput.value = "";
  customSkillInput.focus();
  updatePreview();
  updateProgress();
}

/*  5. EDUCATION */

function addEducation() {
  const entry = { id: nextId(), degree: "", institution: "", year: "" };
  state.education.push(entry);
  renderEducationEntry(entry);
  updatePreview();
  updateProgress();
}

function renderEducationEntry(entry) {
  const wrapper = document.createElement("div");
  wrapper.className = "entry";
  wrapper.dataset.id = entry.id;

  wrapper.innerHTML = `
    <div class="entry__header">
      <span class="entry__label">Education</span>
      <button type="button" class="entry__remove" aria-label="Remove this education entry">Remove</button>
    </div>
    <div class="field">
      <label>Degree / Course</label>
      <input type="text" data-field="degree" placeholder="e.g. Bachelor of Technology" />
    </div>
    <div class="field">
      <label>Institution</label>
      <input type="text" data-field="institution" placeholder="e.g. Delhi University" />
    </div>
    <div class="field">
      <label>Year</label>
      <input type="text" data-field="year" placeholder="e.g. 2022 – 2025" />
    </div>
  `;

  // Update state whenever any field inside this entry changes.
  wrapper.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      const field = input.dataset.field;
      const item = state.education.find((e) => e.id === entry.id);
      if (item) item[field] = input.value;
      updatePreview();
      updateProgress();
    });
  });

  wrapper.querySelector(".entry__remove").addEventListener("click", () => {
    removeEntry(wrapper, () => {
      state.education = state.education.filter((e) => e.id !== entry.id);
      updatePreview();
      updateProgress();
    });
  });

  educationList.appendChild(wrapper);
}

/*  6. EXPERIENCE */

function addExperience() {
  const entry = { id: nextId(), jobTitle: "", company: "", duration: "", description: "" };
  state.experience.push(entry);
  renderExperienceEntry(entry);
  updatePreview();
  updateProgress();
}

function renderExperienceEntry(entry) {
  const wrapper = document.createElement("div");
  wrapper.className = "entry";
  wrapper.dataset.id = entry.id;

  wrapper.innerHTML = `
    <div class="entry__header">
      <span class="entry__label">Experience</span>
      <button type="button" class="entry__remove" aria-label="Remove this experience entry">Remove</button>
    </div>
    <div class="field">
      <label>Job title</label>
      <input type="text" data-field="jobTitle" placeholder="e.g. Web Developer Intern" />
    </div>
    <div class="field">
      <label>Company</label>
      <input type="text" data-field="company" placeholder="e.g. XYZ Technology" />
    </div>
    <div class="field">
      <label>Duration</label>
      <input type="text" data-field="duration" placeholder="e.g. Jun 2026 – Aug 2026" />
    </div>
    <div class="field">
      <label>Description</label>
      <textarea data-field="description" rows="2" placeholder="What did you work on?"></textarea>
    </div>
  `;

  wrapper.querySelectorAll("input, textarea").forEach((input) => {
    input.addEventListener("input", () => {
      const field = input.dataset.field;
      const item = state.experience.find((e) => e.id === entry.id);
      if (item) item[field] = input.value;
      updatePreview();
      updateProgress();
    });
  });

  wrapper.querySelector(".entry__remove").addEventListener("click", () => {
    removeEntry(wrapper, () => {
      state.experience = state.experience.filter((e) => e.id !== entry.id);
      updatePreview();
      updateProgress();
    });
  });

  experienceList.appendChild(wrapper);
}

/*  6b. PROJECTS  */

function addProject() {
  const entry = { id: nextId(), title: "", tech: "", description: "", link: "" };
  state.projects.push(entry);
  renderProjectEntry(entry);
  updatePreview();
  updateProgress();
}

function renderProjectEntry(entry) {
  const wrapper = document.createElement("div");
  wrapper.className = "entry";
  wrapper.dataset.id = entry.id;

  wrapper.innerHTML = `
    <div class="entry__header">
      <span class="entry__label">Project</span>
      <button type="button" class="entry__remove" aria-label="Remove this project entry">Remove</button>
    </div>
    <div class="field">
      <label>Project title</label>
      <input type="text" data-field="title" placeholder="e.g. Interactive Resume Builder" />
    </div>
    <div class="field">
      <label>Tech stack / Tools used</label>
      <input type="text" data-field="tech" placeholder="e.g. HTML, CSS, JavaScript" />
    </div>
    <div class="field">
      <label>Description</label>
      <textarea data-field="description" rows="2" placeholder="What does the project do? What did you build?"></textarea>
    </div>
    <div class="field">
      <label>Link (optional)</label>
      <input type="text" data-field="link" placeholder="e.g. github.com/you/project" />
    </div>
  `;

  wrapper.querySelectorAll("input, textarea").forEach((input) => {
    input.addEventListener("input", () => {
      const field = input.dataset.field;
      const item = state.projects.find((e) => e.id === entry.id);
      if (item) item[field] = input.value;
      updatePreview();
      updateProgress();
    });
  });

  wrapper.querySelector(".entry__remove").addEventListener("click", () => {
    removeEntry(wrapper, () => {
      state.projects = state.projects.filter((e) => e.id !== entry.id);
      updatePreview();
      updateProgress();
    });
  });

  projectList.appendChild(wrapper);
}

// Shared helper: plays a short exit animation, then actually removes the
// element from the DOM and runs whatever state-cleanup callback is passed in.
function removeEntry(wrapperEl, onRemoved) {
  wrapperEl.classList.add("is-removing");
  wrapperEl.addEventListener(
    "animationend",
    () => {
      wrapperEl.remove();
      onRemoved();
    },
    { once: true }
  );
}

/*  7. LIVE PREVIEW */

function updatePreview() {
  const name = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();
  const summary = summaryInput.value.trim();

  const hasAnything =
    name || email || phone || summary ||
    state.skills.size > 0 ||
    state.education.some((e) => e.degree || e.institution || e.year) ||
    state.experience.some((e) => e.jobTitle || e.company || e.duration || e.description) ||
    state.projects.some((e) => e.title || e.tech || e.description || e.link);

  // Toggle empty state vs. actual content.
  if (!hasAnything) {
    emptyState.hidden = false;
    resumeContent.hidden = true;
    return;
  }
  emptyState.hidden = true;
  resumeContent.hidden = false;

  // Name + contact line
  rvName.textContent = name || "Your Name";
  const contactParts = [email, phone].filter(Boolean);
  rvContact.textContent = contactParts.join("  •  ");

  // Summary
  if (summary) {
    rvSummary.textContent = summary;
    rvSummarySection.hidden = false;
  } else {
    rvSummarySection.hidden = true;
  }

  // Skills
  if (state.skills.size > 0) {
    rvSkills.innerHTML = "";
    state.skills.forEach((skill) => {
      const pill = document.createElement("span");
      pill.className = "resume-skill-pill";
      pill.textContent = skill;
      rvSkills.appendChild(pill);
    });
    rvSkillsSection.hidden = false;
  } else {
    rvSkillsSection.hidden = true;
  }

  // Education
  const filledEducation = state.education.filter((e) => e.degree || e.institution || e.year);
  if (filledEducation.length > 0) {
    rvEducation.innerHTML = "";
    filledEducation.forEach((e) => {
      rvEducation.appendChild(buildEducationRow(e));
    });
    rvEducationSection.hidden = false;
  } else {
    rvEducationSection.hidden = true;
  }

  // Experience
  const filledExperience = state.experience.filter(
    (e) => e.jobTitle || e.company || e.duration || e.description
  );
  if (filledExperience.length > 0) {
    rvExperience.innerHTML = "";
    filledExperience.forEach((e) => {
      rvExperience.appendChild(buildExperienceRow(e));
    });
    rvExperienceSection.hidden = false;
  } else {
    rvExperienceSection.hidden = true;
  }

  // Projects
  const filledProjects = state.projects.filter(
    (e) => e.title || e.tech || e.description || e.link
  );
  if (filledProjects.length > 0) {
    rvProjects.innerHTML = "";
    filledProjects.forEach((e) => {
      rvProjects.appendChild(buildProjectRow(e));
    });
    rvProjectsSection.hidden = false;
  } else {
    rvProjectsSection.hidden = true;
  }

  // Small "pop" animation each time the sheet updates.
  const sheet = document.getElementById("resumeSheet");
  sheet.classList.remove("resume-sheet");
  void sheet.offsetWidth; // force reflow so the animation can replay
  sheet.classList.add("resume-sheet");
}

function buildEducationRow(entry) {
  const row = document.createElement("div");
  row.className = "rv-entry";
  row.innerHTML = `
    <div class="rv-entry__top">
      <span class="rv-entry__title">${escapeHtml(entry.degree || "Degree / Course")}</span>
      <span class="rv-entry__meta">${escapeHtml(entry.year || "")}</span>
    </div>
    <div class="rv-entry__org">${escapeHtml(entry.institution || "")}</div>
  `;
  return row;
}

function buildExperienceRow(entry) {
  const row = document.createElement("div");
  row.className = "rv-entry";
  row.innerHTML = `
    <div class="rv-entry__top">
      <span class="rv-entry__title">${escapeHtml(entry.jobTitle || "Job title")}</span>
      <span class="rv-entry__meta">${escapeHtml(entry.duration || "")}</span>
    </div>
    <div class="rv-entry__org">${escapeHtml(entry.company || "")}</div>
    ${entry.description ? `<div class="rv-entry__desc">${escapeHtml(entry.description)}</div>` : ""}
  `;
  return row;
}

function buildProjectRow(entry) {
  const row = document.createElement("div");
  row.className = "rv-entry";
  row.innerHTML = `
    <div class="rv-entry__top">
      <span class="rv-entry__title">${escapeHtml(entry.title || "Project title")}</span>
      <span class="rv-entry__meta">${escapeHtml(entry.tech || "")}</span>
    </div>
    ${entry.description ? `<div class="rv-entry__desc">${escapeHtml(entry.description)}</div>` : ""}
    ${entry.link ? `<div class="rv-entry__link">${escapeHtml(entry.link)}</div>` : ""}
  `;
  return row;
}

// Small safety helper: prevents any typed text from being interpreted as HTML.
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* 8. PROGRESS BAR  */

function updateProgress() {
  // Each item below is worth an equal share of the 100%.
  const checks = [
    fullNameInput.value.trim().length > 0,
    emailInput.value.trim().length > 0,
    phoneInput.value.trim().length > 0,
    summaryInput.value.trim().length > 0,
    state.skills.size > 0,
    state.education.some((e) => e.degree.trim() || e.institution.trim()),
    state.experience.some((e) => e.jobTitle.trim() || e.company.trim()),
    state.projects.some((e) => e.title.trim() || e.description.trim())
  ];

  const completed = checks.filter(Boolean).length;
  const percent = Math.round((completed / checks.length) * 100);

  progressFill.style.width = percent + "%";
  progressPercent.textContent = percent + "%";
  progressBar.setAttribute("aria-valuenow", String(percent));
}

/*  9. CLEAR FORM / PRINT  */

function clearForm() {
  const confirmed = window.confirm("Clear all entered information? This can't be undone.");
  if (!confirmed) return;

  // Reset simple fields
  form.reset();

  // Reset skills
  state.skills.clear();
  skillTagsContainer.querySelectorAll(".skill-tag").forEach((btn) => {
    btn.classList.remove("is-selected");
    btn.setAttribute("aria-pressed", "false");
  });
  // Remove any custom skill tags that aren't part of the original suggested list
  [...skillTagsContainer.children].forEach((btn) => {
    if (!SUGGESTED_SKILLS.includes(btn.dataset.skill)) {
      btn.remove();
    }
  });

  // Reset dynamic lists
  state.education = [];
  state.experience = [];
  state.projects = [];
  educationList.innerHTML = "";
  experienceList.innerHTML = "";
  projectList.innerHTML = "";
  addEducation();
  addExperience();
  addProject();

  updatePreview();
  updateProgress();
}