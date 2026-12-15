
import { useState, useEffect } from "react";
import "./App.css";

const initialJobs = [
  {
    id: 1,
    company: "Infosys",
    role: "Frontend Developer",
    location: "Hyderabad",
    type: "Full-time",
    date: "2026-11-20",
    status: "Applied",
  },
  {
    id: 2,
    company: "Virtusa",
    role: "Software Engineer",
    location: "Hyderabad",
    type: "Full-time",
    date: "2026-11-22",
    status: "Interview",
  },
  {
    id: 3,
    company: "TCS",
    role: "React Developer",
    location: "Bangalore",
    type: "Full-time",
    date: "2026-11-18",
    status: "Rejected",
  },
];

function App() {
  const [currentPage, setCurrentPage] = useState(
    () => window.location.hash.slice(1) || "dashboard"
  );
  const [jobs, setJobs] = useState(() => {
    const savedJobs = localStorage.getItem("jobtrack-jobs");
    return savedJobs ? JSON.parse(savedJobs) : initialJobs;
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    company: "",
    role: "",
    location: "",
    type: "Full-time",
    date: "",
    status: "Applied",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem("jobtrack-jobs", JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    function handleHashChange() {
      setCurrentPage(window.location.hash.slice(1) || "dashboard");
    }

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("popstate", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("popstate", handleHashChange);
    };
  }, []);

  const total = jobs.length;
  const interviews = jobs.filter(
    (job) => job.status === "Interview"
  ).length;
  const offers = jobs.filter(
    (job) => job.status === "Offer"
  ).length;
  const rejected = jobs.filter(
    (job) => job.status === "Rejected"
  ).length;

  const matchesSearch = (job) =>
    job.company.toLowerCase().includes(search.toLowerCase()) ||
    job.role.toLowerCase().includes(search.toLowerCase());

  const filteredJobs = jobs.filter((job) => {
    const matchesFilter = filter === "All" || job.status === filter;

    return matchesSearch(job) && matchesFilter;
  });
  const interviewJobs = jobs.filter(
    (job) => job.status === "Interview" && matchesSearch(job)
  );
  const visibleJobs = currentPage === "interviews" ? interviewJobs : filteredJobs;

  function navigateTo(page) {
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, "", `#${page}`);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (editingId !== null) {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === editingId ? { ...form, id: editingId } : job
        )
      );
    } else {
      setJobs((prev) => [
        { ...form, id: Date.now() },
        ...prev,
      ]);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(job) {
    setForm({
      company: job.company,
      role: job.role,
      location: job.location,
      type: job.type,
      date: job.date,
      status: job.status,
    });
    setEditingId(job.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this application?")) {
      setJobs((prev) => prev.filter((job) => job.id !== id));
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">J</div>
          <span>JobTrack</span>
        </div>

        <nav className="nav-menu">
          <a
            href="#dashboard"
            onClick={(event) => {
              event.preventDefault();
              navigateTo("dashboard");
            }}
            className={`nav-item ${currentPage === "dashboard" ? "active" : ""}`}
            aria-current={currentPage === "dashboard" ? "page" : undefined}
            title="Dashboard"
          >
            <span>▦</span> Dashboard
          </a>
          <a
            href="#applications"
            onClick={(event) => {
              event.preventDefault();
              navigateTo("applications");
            }}
            className={`nav-item ${currentPage === "applications" ? "active" : ""}`}
            aria-current={currentPage === "applications" ? "page" : undefined}
            title="Applications"
          >
            <span>▤</span> Applications
          </a>
          <a
            href="#interviews"
            onClick={(event) => {
              event.preventDefault();
              navigateTo("interviews");
            }}
            className={`nav-item ${currentPage === "interviews" ? "active" : ""}`}
            aria-current={currentPage === "interviews" ? "page" : undefined}
            title="Interviews"
          >
            <span>◷</span> Interviews
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">F</div>
            <div>
              <strong>Job Seeker</strong>
              <small>Career Dashboard</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">CAREER MANAGEMENT</p>
            <h1>
              {currentPage === "interviews"
                ? "Interviews"
                : currentPage === "applications"
                  ? "Applications"
                  : "Dashboard"}
            </h1>
          </div>

          <button
            className="primary-btn"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
              setShowForm(true);
            }}
          >
            + Add Application
          </button>
        </header>

        {currentPage === "dashboard" && (
          <>
            <section className="welcome-section">
              <div>
                <h2>Welcome back! 👋</h2>
                <p>Keep track of your job search and career progress.</p>
              </div>
            </section>

            <section className="stats-grid">
              <StatCard title="Total Applications" value={total} icon="▤" />
              <StatCard title="Interviews" value={interviews} icon="◷" />
              <StatCard title="Offers" value={offers} icon="✧" />
              <StatCard title="Rejected" value={rejected} icon="×" />
            </section>
          </>
        )}

        <section
          className="applications-section"
          id={currentPage === "interviews" ? "interviews" : "applications"}
        >
          <div className="section-heading">
            <div>
              <h2>{currentPage === "interviews" ? "Interview Pipeline" : "My Applications"}</h2>
              <p>
                {currentPage === "interviews"
                  ? `${interviews} application${interviews === 1 ? "" : "s"} currently in the interview stage.`
                  : "Manage and track your job applications."}
              </p>
            </div>
          </div>

          <div className="toolbar">
            <input
              className="search-input"
              type="text"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {currentPage !== "interviews" && (
              <select
                className="filter-select"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            )}
          </div>

          <div className="job-list">
            {visibleJobs.length === 0 ? (
              <div className="empty-state">
                <h3>{currentPage === "interviews" ? "No interviews yet" : "No applications found"}</h3>
                <p>
                  {currentPage === "interviews"
                    ? "Applications marked as Interview will appear here."
                    : "Add a job or change your search filters."}
                </p>
              </div>
            ) : (
              visibleJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        </section>
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId !== null ? "Edit Application" : "Add Application"}</h2>
              <button className="close-btn" onClick={closeForm}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  Company Name
                  <input
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="e.g. Infosys"
                    required
                  />
                </label>

                <label>
                  Job Role
                  <input
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    placeholder="e.g. Frontend Developer"
                    required
                  />
                </label>

                <label>
                  Location
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Hyderabad"
                    required
                  />
                </label>

                <label>
                  Job Type
                  <select name="type" value={form.type} onChange={handleChange}>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Remote</option>
                  </select>
                </label>

                <label>
                  Applied Date
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Application Status
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Offer</option>
                    <option>Rejected</option>
                  </select>
                </label>
              </div>

              <div className="form-actions">
                <button type="button" className="secondary-btn" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  {editingId !== null ? "Save Changes" : "Add Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{title}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <h2>{value}</h2>
      <p>Application overview</p>
    </div>
  );
}

function JobCard({ job, onEdit, onDelete }) {
  return (
    <div className="job-card">
      <div className="company-logo">
        {job.company.charAt(0).toUpperCase()}
      </div>

      <div className="job-details">
        <h3>{job.role}</h3>
        <p className="company-name">{job.company}</p>

        <div className="job-meta">
          <span>⌖ {job.location}</span>
          <span>▣ {job.type}</span>
          <span>◷ {job.date}</span>
        </div>
      </div>

      <div className="job-actions">
        <span className={`status-badge ${job.status.toLowerCase()}`}>
          {job.status}
        </span>

        <button className="action-btn" onClick={() => onEdit(job)}>
          Edit
        </button>

        <button className="delete-btn" onClick={() => onDelete(job.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default App;
