import { useEffect, useState } from "react";
import { Plus, Users, RefreshCw, X } from "lucide-react";

function Tenants() {
const [tenants, setTenants] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [showModal, setShowModal] = useState(false);
const [saving, setSaving] = useState(false);
const [formError, setFormError] = useState("");

const [formData, setFormData] = useState({
first_name: "",
last_name: "",
email: "",
phone: "",
status: "ACTIVE",
});

const fetchTenants = async () => {
setLoading(true);
setError("");


try {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    "http://127.0.0.1:8000/api/tenants/",
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to load tenants.");
  }

  const data = await response.json();

  setTenants(
    Array.isArray(data)
      ? data
      : data.results || []
  );
} catch (err) {
  setError(err.message);
} finally {
  setLoading(false);
}


};

useEffect(() => {
fetchTenants();
}, []);

const handleInputChange = (event) => {
const { name, value } = event.target;


setFormData((previous) => ({
  ...previous,
  [name]: value,
}));


};

const openModal = () => {
setFormError("");


setFormData({
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  status: "ACTIVE",
});

setShowModal(true);


};

const closeModal = () => {
if (saving) return;


setShowModal(false);
setFormError("");


};

const handleSubmit = async (event) => {
event.preventDefault();


setSaving(true);
setFormError("");

try {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    "http://127.0.0.1:8000/api/tenants/",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    if (typeof data === "object") {
      const messages = Object.entries(data)
        .map(([field, message]) => {
          const readableField =
            field.charAt(0).toUpperCase() +
            field.slice(1).replace("_", " ");

          const readableMessage = Array.isArray(message)
            ? message.join(" ")
            : message;

          return `${readableField}: ${readableMessage}`;
        })
        .join(" ");

      throw new Error(
        messages || "Unable to create tenant."
      );
    }

    throw new Error("Unable to create tenant.");
  }

  setShowModal(false);

  setFormData({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    status: "ACTIVE",
  });

  await fetchTenants();
} catch (err) {
  setFormError(err.message);
} finally {
  setSaving(false);
}


};

return ( <div className="dashboard-page">

```
  {/* PAGE HEADER */}

  <div className="page-header">
    <div>
      <p className="eyebrow">TENANTS</p>

      <h1>Tenant Management</h1>

      <p className="page-description">
        Manage tenant information and their current occupancy.
      </p>
    </div>

    <div className="page-actions">

      <button
        className="secondary-button"
        onClick={fetchTenants}
        disabled={loading}
      >
        <RefreshCw size={15} />
        Refresh
      </button>

      <button
        className="primary-button"
        onClick={openModal}
      >
        <Plus size={16} />
        Add Tenant
      </button>

    </div>
  </div>


  {/* SUMMARY */}

  <div className="stats-row">

    <div className="stat-card">

      <div className="stat-icon">
        <Users size={17} />
      </div>

      <div>
        <span className="stat-label">
          TOTAL TENANTS
        </span>

        <strong>
          {tenants.length}
        </strong>
      </div>

    </div>

  </div>


  {/* TENANT LIST */}

  <div className="content-card">

    <div className="content-card-header">

      <div>
        <h2>All Tenants</h2>

        <p>
          Current tenant records in RentFlow.
        </p>
      </div>

      <span className="record-count">
        {tenants.length} records
      </span>

    </div>


    {loading && (
      <div className="empty-state">
        <p>Loading tenants...</p>
      </div>
    )}


    {!loading && error && (
      <div className="empty-state error-state">

        <p>{error}</p>

        <button
          className="secondary-button"
          onClick={fetchTenants}
        >
          Try again
        </button>

      </div>
    )}


    {!loading &&
      !error &&
      tenants.length === 0 && (

        <div className="empty-state">

          <Users size={24} />

          <h3>No tenants yet</h3>

          <p>
            Add your first tenant to start managing occupancy.
          </p>

        </div>
      )}


    {!loading &&
      !error &&
      tenants.length > 0 && (

        <div className="tenant-table">

          <div className="tenant-table-header">
            <span>Tenant</span>
            <span>Contact</span>
            <span>Unit</span>
            <span>Status</span>
          </div>


          {tenants.map((tenant) => (

            <div
              className="tenant-row"
              key={tenant.id}
            >

              <div className="tenant-name">

                <div className="tenant-avatar">
                  {(tenant.first_name || "?")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>

                  <strong>
                    {tenant.first_name}{" "}
                    {tenant.last_name}
                  </strong>

                  <span>
                    Tenant #{tenant.id}
                  </span>

                </div>

              </div>


              <div className="tenant-contact">

                <span>
                  {tenant.phone || "—"}
                </span>

                <small>
                  {tenant.email || "—"}
                </small>

              </div>


              <div className="tenant-unit">
                {tenant.unit_number ||
                  tenant.unit?.unit_number ||
                  "—"}
              </div>


              <div>

                <span
                  className={`status-badge ${
                    tenant.status?.toLowerCase() === "active"
                      ? "active"
                      : "inactive"
                  }`}
                >
                  {tenant.status || "Unknown"}
                </span>

              </div>

            </div>

          ))}

        </div>

      )}

  </div>


  {/* ADD TENANT MODAL */}

  {showModal && (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >

      <div className="tenant-modal">

        <div className="modal-header">

          <div>
            <p className="eyebrow">NEW TENANT</p>

            <h2>Add Tenant</h2>

            <p>
              Create a tenant record for RentFlow.
            </p>
          </div>

          <button
            className="modal-close"
            onClick={closeModal}
            disabled={saving}
            aria-label="Close"
          >
            <X size={18} />
          </button>

        </div>


        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-field">

              <label htmlFor="first_name">
                First name
              </label>

              <input
                id="first_name"
                name="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleInputChange}
                placeholder="Rahul"
                required
              />

            </div>


            <div className="form-field">

              <label htmlFor="last_name">
                Last name
              </label>

              <input
                id="last_name"
                name="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleInputChange}
                placeholder="Sharma"
                required
              />

            </div>

          </div>


          <div className="form-field">

            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="rahul@example.com"
              required
            />

          </div>


          <div className="form-field">

            <label htmlFor="phone">
              Phone
            </label>

            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="9876543210"
              required
            />

          </div>


          <div className="form-field">

            <label htmlFor="status">
              Status
            </label>

            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleInputChange}
            >
              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>
            </select>

          </div>


          {formError && (
            <div className="form-error">
              {formError}
            </div>
          )}


          <div className="modal-actions">

            <button
              type="button"
              className="secondary-button"
              onClick={closeModal}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              {saving ? "Adding..." : "Add Tenant"}
            </button>

          </div>

        </form>

      </div>

    </div>
  )}

</div>


);
}

export default Tenants;
