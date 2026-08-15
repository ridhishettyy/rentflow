import { useEffect, useState } from "react";
import {
Plus,
Wrench,
RefreshCw,
X,
} from "lucide-react";

function Maintenance() {
const [requests, setRequests] = useState([]);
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
title: "",
description: "",
priority: "MEDIUM",
status: "OPEN",
assigned_to: "",
estimated_cost: "",
actual_cost: "",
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
  const [
    requestsResponse,
    tenantsResponse,
    unitsResponse,
  ] = await Promise.all([
    fetch(
      "http://127.0.0.1:8000/api/maintenance/",
      {
        headers: getHeaders(),
      }
    ),

    fetch(
      "http://127.0.0.1:8000/api/tenants/",
      {
        headers: getHeaders(),
      }
    ),

    fetch(
      "http://127.0.0.1:8000/api/units/",
      {
        headers: getHeaders(),
      }
    ),
  ]);

  if (
    !requestsResponse.ok ||
    !tenantsResponse.ok ||
    !unitsResponse.ok
  ) {
    throw new Error(
      "Unable to load maintenance data."
    );
  }

  const requestsData =
    await requestsResponse.json();

  const tenantsData =
    await tenantsResponse.json();

  const unitsData =
    await unitsResponse.json();

  setRequests(
    Array.isArray(requestsData)
      ? requestsData
      : requestsData.results || []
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

const openCount = requests.filter(
(request) => request.status === "OPEN"
).length;

const inProgressCount = requests.filter(
(request) => request.status === "IN_PROGRESS"
).length;

const resolvedCount = requests.filter(
(request) => request.status === "RESOLVED"
).length;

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
  title: "",
  description: "",
  priority: "MEDIUM",
  status: "OPEN",
  assigned_to: "",
  estimated_cost: "",
  actual_cost: "",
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
    "http://127.0.0.1:8000/api/maintenance/",
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        tenant: Number(formData.tenant),
        unit: Number(formData.unit),
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        status: formData.status,
        assigned_to: formData.assigned_to,
        estimated_cost:
          formData.estimated_cost
            ? Number(formData.estimated_cost)
            : null,
        actual_cost:
          formData.actual_cost
            ? Number(formData.actual_cost)
            : null,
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

          const readableMessage =
            Array.isArray(message)
              ? message.join(" ")
              : message;

          return `${readableField}: ${readableMessage}`;
        })
        .join(" ");

      throw new Error(
        messages ||
          "Unable to create maintenance request."
      );
    }

    throw new Error(
      "Unable to create maintenance request."
    );
  }

  setShowModal(false);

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
      <p className="eyebrow">MAINTENANCE</p>

      <h1>Maintenance Operations</h1>

      <p className="page-description">
        Track property issues from reporting to resolution.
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
        Add Request
      </button>

    </div>

  </div>


  {/* STATS */}

  <div className="maintenance-stats">

    <div className="stat-card">

      <div className="stat-icon">
        <Wrench size={17} />
      </div>

      <div>
        <span className="stat-label">
          TOTAL REQUESTS
        </span>

        <strong>
          {requests.length}
        </strong>
      </div>

    </div>


    <div className="stat-card">

      <div className="stat-icon">
        <Wrench size={17} />
      </div>

      <div>
        <span className="stat-label">
          OPEN
        </span>

        <strong>
          {openCount}
        </strong>
      </div>

    </div>


    <div className="stat-card">

      <div className="stat-icon">
        <Wrench size={17} />
      </div>

      <div>
        <span className="stat-label">
          IN PROGRESS
        </span>

        <strong>
          {inProgressCount}
        </strong>
      </div>

    </div>


    <div className="stat-card">

      <div className="stat-icon">
        <Wrench size={17} />
      </div>

      <div>
        <span className="stat-label">
          RESOLVED
        </span>

        <strong>
          {resolvedCount}
        </strong>
      </div>

    </div>

  </div>


  {/* REQUEST LIST */}

  <div className="content-card">

    <div className="content-card-header">

      <div>
        <h2>Maintenance Requests</h2>

        <p>
          Current maintenance activity across occupied units.
        </p>
      </div>

      <span className="record-count">
        {requests.length} records
      </span>

    </div>


    {loading && (
      <div className="empty-state">
        <p>Loading maintenance requests...</p>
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
      requests.length === 0 && (

        <div className="empty-state">

          <Wrench size={24} />

          <h3>No maintenance requests</h3>

          <p>
            Everything is currently clear.
          </p>

        </div>
      )}


    {!loading &&
      !error &&
      requests.length > 0 && (

        <div className="maintenance-table">

          <div className="maintenance-table-header">

            <span>Issue</span>
            <span>Tenant</span>
            <span>Unit</span>
            <span>Priority</span>
            <span>Status</span>
            <span>Assigned To</span>

          </div>


          {requests.map((request) => (

            <div
              className="maintenance-row"
              key={request.id}
            >

              <div className="maintenance-issue">

                <strong>
                  {request.title}
                </strong>

                <span>
                  {request.description}
                </span>

              </div>


              <div className="maintenance-tenant">
                {request.tenant_name || "—"}
              </div>


              <div className="maintenance-unit">
                {request.unit_number || "—"}
              </div>


              <div>

                <span
                  className={`priority-badge ${
                    request.priority?.toLowerCase()
                  }`}
                >
                  {request.priority || "—"}
                </span>

              </div>


              <div>

                <span
                  className={`status-badge ${
                    request.status?.toLowerCase()
                  }`}
                >
                  {request.status ===
                  "IN_PROGRESS"
                    ? "In Progress"
                    : request.status || "—"}
                </span>

              </div>


              <div className="maintenance-assigned">
                {request.assigned_to || "Unassigned"}
              </div>

            </div>

          ))}

        </div>

      )}

  </div>


  {/* ADD REQUEST MODAL */}

  {showModal && (

    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          closeModal();
        }
      }}
    >

      <div className="tenant-modal">

        <div className="modal-header">

          <div>

            <p className="eyebrow">
              NEW REQUEST
            </p>

            <h2>
              Add Maintenance Request
            </h2>

            <p>
              Record an issue reported for a unit.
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
                Select unit
              </option>

              {units.map((unit) => (

                <option
                  key={unit.id}
                  value={unit.id}
                >
                  {unit.unit_number}{" "}
                  —{" "}
                  {unit.status}
                </option>

              ))}

            </select>

          </div>


          {/* TITLE */}

          <div className="form-field">

            <label htmlFor="title">
              Issue title
            </label>

            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g. Bathroom tap leaking"
              maxLength="200"
              required
            />

          </div>


          {/* DESCRIPTION */}

          <div className="form-field">

            <label htmlFor="description">
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the issue..."
              rows="4"
              required
            />

          </div>


          {/* PRIORITY / STATUS */}

          <div className="form-grid">

            <div className="form-field">

              <label htmlFor="priority">
                Priority
              </label>

              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
              >

                <option value="LOW">
                  Low
                </option>

                <option value="MEDIUM">
                  Medium
                </option>

                <option value="HIGH">
                  High
                </option>

                <option value="URGENT">
                  Urgent
                </option>

              </select>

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

                <option value="OPEN">
                  Open
                </option>

                <option value="IN_PROGRESS">
                  In Progress
                </option>

                <option value="RESOLVED">
                  Resolved
                </option>

                <option value="CANCELLED">
                  Cancelled
                </option>

              </select>

            </div>

          </div>


          {/* ASSIGNED TO */}

          <div className="form-field">

            <label htmlFor="assigned_to">
              Assigned to
            </label>

            <input
              id="assigned_to"
              name="assigned_to"
              type="text"
              value={formData.assigned_to}
              onChange={handleInputChange}
              placeholder="e.g. Ravi - Maintenance"
              maxLength="150"
            />

          </div>


          {/* COSTS */}

          <div className="form-grid">

            <div className="form-field">

              <label htmlFor="estimated_cost">
                Estimated cost
              </label>

              <input
                id="estimated_cost"
                name="estimated_cost"
                type="number"
                min="0"
                step="0.01"
                value={formData.estimated_cost}
                onChange={handleInputChange}
                placeholder="Optional"
              />

            </div>


            <div className="form-field">

              <label htmlFor="actual_cost">
                Actual cost
              </label>

              <input
                id="actual_cost"
                name="actual_cost"
                type="number"
                min="0"
                step="0.01"
                value={formData.actual_cost}
                onChange={handleInputChange}
                placeholder="Optional"
              />

            </div>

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
              {saving
                ? "Saving..."
                : "Create Request"}
            </button>

          </div>

        </form>

      </div>

    </div>

  )}

</div>


);
}

export default Maintenance;
