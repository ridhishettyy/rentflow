import { useEffect, useState } from "react";
import {
Plus,
FileText,
RefreshCw,
X,
} from "lucide-react";

function Leases() {
const [leases, setLeases] = useState([]);
const [tenants, setTenants] = useState([]);
const [units, setUnits] = useState([]);

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [showModal, setShowModal] = useState(false);
const [saving, setSaving] = useState(false);
const [formError, setFormError] = useState("");

const [formData, setFormData] = useState({
tenant: "",
unit: "",
start_date: "",
end_date: "",
monthly_rent: "",
security_deposit: "",
status: "ACTIVE",
});

const getHeaders = () => ({
Authorization: `Bearer ${localStorage.getItem(
      "access_token"
    )}`,
"Content-Type": "application/json",
});

const fetchData = async () => {
setLoading(true);
setError("");


try {
  const [leasesResponse, tenantsResponse, unitsResponse] =
    await Promise.all([
      fetch("http://127.0.0.1:8000/api/leases/", {
        headers: getHeaders(),
      }),

      fetch("http://127.0.0.1:8000/api/tenants/", {
        headers: getHeaders(),
      }),

      fetch("http://127.0.0.1:8000/api/units/", {
        headers: getHeaders(),
      }),
    ]);

  if (
    !leasesResponse.ok ||
    !tenantsResponse.ok ||
    !unitsResponse.ok
  ) {
    throw new Error("Unable to load lease data.");
  }

  const leasesData = await leasesResponse.json();

  const tenantsData = await tenantsResponse.json();
  console.log("TENANTS FROM API:", tenantsData);

  const unitsData = await unitsResponse.json();

  setLeases(
    Array.isArray(leasesData)
      ? leasesData
      : leasesData.results || []
  );

  setTenants(
    Array.isArray(tenantsData)
      ? tenantsData
      : tenantsData.results || []
  );

  setUnits(
    Array.isArray(unitsData)
      ? unitsData
      : unitsData.results || []
  );
} catch (err) {
  setError(err.message);
} finally {
  setLoading(false);
}


};

useEffect(() => {
fetchData();
}, []);

const activeLeases = leases.filter(
(lease) => lease.status === "ACTIVE"
);

const totalMonthlyRent = activeLeases.reduce(
(total, lease) =>
total + Number(lease.monthly_rent || 0),
0
);

const availableUnits = units.filter(
(unit) => unit.status === "VACANT"
);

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
  tenant: "",
  unit: "",
  start_date: "",
  end_date: "",
  monthly_rent: "",
  security_deposit: "",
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
  const response = await fetch(
    "http://127.0.0.1:8000/api/leases/",
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        ...formData,
        tenant: Number(formData.tenant),
        unit: Number(formData.unit),
      }),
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
        messages || "Unable to create lease."
      );
    }

    throw new Error("Unable to create lease.");
  }

  setShowModal(false);

  setFormData({
    tenant: "",
    unit: "",
    start_date: "",
    end_date: "",
    monthly_rent: "",
    security_deposit: "",
    status: "ACTIVE",
  });

  await fetchData();
} catch (err) {
  setFormError(err.message);
} finally {
  setSaving(false);
}


};

return ( <div className="dashboard-page">

```
  {/* HEADER */}

  <div className="page-header">

    <div>
      <p className="eyebrow">LEASES</p>

      <h1>Lease Management</h1>

      <p className="page-description">
        Manage rental agreements, lease periods, and rent.
      </p>
    </div>

    <div className="page-actions">

      <button
        className="secondary-button"
        onClick={fetchData}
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
        Add Lease
      </button>

    </div>

  </div>


  {/* STATS */}

  <div className="lease-stats">

    <div className="stat-card">

      <div className="stat-icon">
        <FileText size={17} />
      </div>

      <div>
        <span className="stat-label">
          TOTAL LEASES
        </span>

        <strong>
          {leases.length}
        </strong>
      </div>

    </div>


    <div className="stat-card">

      <div className="stat-icon">
        <FileText size={17} />
      </div>

      <div>
        <span className="stat-label">
          ACTIVE LEASES
        </span>

        <strong>
          {activeLeases.length}
        </strong>
      </div>

    </div>


    <div className="stat-card">

      <div className="stat-icon">
        <span style={{ fontSize: "15px" }}>₹</span>
      </div>

      <div>
        <span className="stat-label">
          MONTHLY RENT
        </span>

        <strong>
          ₹{totalMonthlyRent.toLocaleString("en-IN")}
        </strong>
      </div>

    </div>

  </div>


  {/* LEASE LIST */}

  <div className="content-card">

    <div className="content-card-header">

      <div>
        <h2>All Leases</h2>

        <p>
          Current rental agreements in RentFlow.
        </p>
      </div>

      <span className="record-count">
        {leases.length} records
      </span>

    </div>


    {loading && (
      <div className="empty-state">
        <p>Loading leases...</p>
      </div>
    )}


    {!loading && error && (
      <div className="empty-state error-state">

        <p>{error}</p>

        <button
          className="secondary-button"
          onClick={fetchData}
        >
          Try again
        </button>

      </div>
    )}


    {!loading &&
      !error &&
      leases.length === 0 && (

        <div className="empty-state">

          <FileText size={24} />

          <h3>No leases yet</h3>

          <p>
            Create your first lease to connect a tenant
            with a unit.
          </p>

        </div>
      )}


    {!loading &&
      !error &&
      leases.length > 0 && (

        <div className="lease-table">

          <div className="lease-table-header">

            <span>Tenant</span>
            <span>Unit</span>
            <span>Lease Period</span>
            <span>Rent</span>
            <span>Deposit</span>
            <span>Status</span>

          </div>


          {leases.map((lease) => (

            <div
              className="lease-row"
              key={lease.id}
            >

              <div className="lease-tenant">

                <strong>
                  {lease.tenant_name ||
                    "Unknown Tenant"}
                </strong>

                <span>
                  Lease #{lease.id}
                </span>

              </div>


              <div className="lease-unit">
                {lease.unit_number || "—"}
              </div>


              <div className="lease-period">

                <span>
                  {lease.start_date}
                </span>

                <small>
                  to {lease.end_date}
                </small>

              </div>


              <div className="lease-rent">
                ₹
                {Number(
                  lease.monthly_rent || 0
                ).toLocaleString("en-IN")}
              </div>


              <div className="lease-deposit">
                ₹
                {Number(
                  lease.security_deposit || 0
                ).toLocaleString("en-IN")}
              </div>


              <div>

                <span
                  className={`status-badge ${
                    lease.status?.toLowerCase()
                  }`}
                >
                  {lease.status || "Unknown"}
                </span>

              </div>

            </div>

          ))}

        </div>

      )}

  </div>


  {/* ADD LEASE MODAL */}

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

            <p className="eyebrow">
              NEW LEASE
            </p>

            <h2>
              Add Lease
            </h2>

            <p>
              Create a rental agreement for a tenant.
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

          {/* TENANT */}

          <div className="form-field">

            <label htmlFor="tenant">
              Tenant
            </label>

            <select
              id="tenant"
              name="tenant"
              value={formData.tenant}
              onChange={handleInputChange}
              required
            >

              <option value="">
                Select tenant
              </option>

              {tenants.map((tenant) => (

                <option
                  key={tenant.id}
                  value={tenant.id}
                >
                  {tenant.first_name}{" "}
                  {tenant.last_name}
                </option>

              ))}

            </select>

          </div>


          {/* UNIT */}

          <div className="form-field">

            <label htmlFor="unit">
              Unit
            </label>

            <select
              id="unit"
              name="unit"
              value={formData.unit}
              onChange={handleInputChange}
              required
            >

              <option value="">
                Select vacant unit
              </option>

              {availableUnits.map((unit) => (

                <option
                  key={unit.id}
                  value={unit.id}
                >
                  {unit.unit_number} — ₹
                  {Number(
                    unit.monthly_rent || 0
                  ).toLocaleString("en-IN")}
                </option>

              ))}

            </select>

            {availableUnits.length === 0 && (
              <small className="form-help">
                No vacant units are currently available.
              </small>
            )}

          </div>


          {/* DATES */}

          <div className="form-grid">

            <div className="form-field">

              <label htmlFor="start_date">
                Start date
              </label>

              <input
                id="start_date"
                name="start_date"
                type="date"
                value={formData.start_date}
                onChange={handleInputChange}
                required
              />

            </div>


            <div className="form-field">

              <label htmlFor="end_date">
                End date
              </label>

              <input
                id="end_date"
                name="end_date"
                type="date"
                value={formData.end_date}
                onChange={handleInputChange}
                required
              />

            </div>

          </div>


          {/* RENT / DEPOSIT */}

          <div className="form-grid">

            <div className="form-field">

              <label htmlFor="monthly_rent">
                Monthly rent
              </label>

              <input
                id="monthly_rent"
                name="monthly_rent"
                type="number"
                min="0"
                step="0.01"
                value={formData.monthly_rent}
                onChange={handleInputChange}
                placeholder="15000"
                required
              />

            </div>


            <div className="form-field">

              <label htmlFor="security_deposit">
                Security deposit
              </label>

              <input
                id="security_deposit"
                name="security_deposit"
                type="number"
                min="0"
                step="0.01"
                value={formData.security_deposit}
                onChange={handleInputChange}
                placeholder="30000"
                required
              />

            </div>

          </div>


          {/* STATUS */}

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

              <option value="EXPIRED">
                Expired
              </option>

              <option value="TERMINATED">
                Terminated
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
              disabled={
                saving ||
                availableUnits.length === 0
              }
            >
              {saving
                ? "Creating..."
                : "Create Lease"}
            </button>

          </div>

        </form>

      </div>

    </div>

  )}

</div>


);
}

export default Leases;
