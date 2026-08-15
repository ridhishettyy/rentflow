import { useEffect, useState } from "react";
import {
Plus,
CreditCard,
RefreshCw,
X,
} from "lucide-react";

function Payments() {
const [payments, setPayments] = useState([]);
const [leases, setLeases] = useState([]);

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [showModal, setShowModal] = useState(false);
const [saving, setSaving] = useState(false);
const [formError, setFormError] = useState("");

const [formData, setFormData] = useState({
lease: "",
amount: "",
due_date: "",
payment_date: "",
status: "PENDING",
payment_method: "",
transaction_reference: "",
notes: "",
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
  const [paymentsResponse, leasesResponse] =
    await Promise.all([
      fetch(
        "http://127.0.0.1:8000/api/payments/",
        {
          headers: getHeaders(),
        }
      ),

      fetch(
        "http://127.0.0.1:8000/api/leases/",
        {
          headers: getHeaders(),
        }
      ),
    ]);

  if (
    !paymentsResponse.ok ||
    !leasesResponse.ok
  ) {
    throw new Error(
      "Unable to load payment data."
    );
  }

  const paymentsData =
    await paymentsResponse.json();

  const leasesData =
    await leasesResponse.json();

  setPayments(
    Array.isArray(paymentsData)
      ? paymentsData
      : paymentsData.results || []
  );

  setLeases(
    Array.isArray(leasesData)
      ? leasesData
      : leasesData.results || []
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

const totalCollected = payments
.filter((payment) => payment.status === "PAID")
.reduce(
(total, payment) =>
total + Number(payment.amount || 0),
0
);

const pendingAmount = payments
.filter((payment) => payment.status === "PENDING")
.reduce(
(total, payment) =>
total + Number(payment.amount || 0),
0
);

const overdueAmount = payments
.filter((payment) => payment.status === "OVERDUE")
.reduce(
(total, payment) =>
total + Number(payment.amount || 0),
0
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
  lease: "",
  amount: "",
  due_date: "",
  payment_date: "",
  status: "PENDING",
  payment_method: "",
  transaction_reference: "",
  notes: "",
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
    "http://127.0.0.1:8000/api/payments/",
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        ...formData,
        lease: Number(formData.lease),
        amount: Number(formData.amount),
        payment_date:
          formData.payment_date || null,
        payment_method:
          formData.payment_method || null,
        transaction_reference:
          formData.transaction_reference || null,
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
          "Unable to create payment."
      );
    }

    throw new Error(
      "Unable to create payment."
    );
  }

  setShowModal(false);

  setFormData({
    lease: "",
    amount: "",
    due_date: "",
    payment_date: "",
    status: "PENDING",
    payment_method: "",
    transaction_reference: "",
    notes: "",
  });

  await fetchData();
} catch (err) {
  setFormError(err.message);
} finally {
  setSaving(false);
}


};

return ( <div className="dashboard-page">


  {/* HEADER */}

  <div className="page-header">

    <div>
      <p className="eyebrow">PAYMENTS</p>

      <h1>Payment Management</h1>

      <p className="page-description">
        Track rent payments, due dates, and outstanding amounts.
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
        Add Payment
      </button>

    </div>

  </div>


  {/* STATS */}

  <div className="payment-stats">

    <div className="stat-card">

      <div className="stat-icon">
        <CreditCard size={17} />
      </div>

      <div>
        <span className="stat-label">
          RENT COLLECTED
        </span>

        <strong>
          ₹{totalCollected.toLocaleString("en-IN")}
        </strong>
      </div>

    </div>


    <div className="stat-card">

      <div className="stat-icon">
        <CreditCard size={17} />
      </div>

      <div>
        <span className="stat-label">
          PENDING
        </span>

        <strong>
          ₹{pendingAmount.toLocaleString("en-IN")}
        </strong>
      </div>

    </div>


    <div className="stat-card">

      <div className="stat-icon">
        <CreditCard size={17} />
      </div>

      <div>
        <span className="stat-label">
          OVERDUE
        </span>

        <strong>
          ₹{overdueAmount.toLocaleString("en-IN")}
        </strong>
      </div>

    </div>

  </div>


  {/* PAYMENT LIST */}

  <div className="content-card">

    <div className="content-card-header">

      <div>
        <h2>All Payments</h2>

        <p>
          Rent payment records in RentFlow.
        </p>
      </div>

      <span className="record-count">
        {payments.length} records
      </span>

    </div>


    {loading && (
      <div className="empty-state">
        <p>Loading payments...</p>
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
      payments.length === 0 && (

        <div className="empty-state">

          <CreditCard size={24} />

          <h3>No payments yet</h3>

          <p>
            Add a payment to start tracking rent collection.
          </p>

        </div>
      )}


    {!loading &&
      !error &&
      payments.length > 0 && (

        <div className="payment-table">

          <div className="payment-table-header">

            <span>Tenant</span>
            <span>Unit</span>
            <span>Due Date</span>
            <span>Amount</span>
            <span>Method</span>
            <span>Status</span>

          </div>


          {payments.map((payment) => (

            <div
              className="payment-row"
              key={payment.id}
            >

              <div className="payment-tenant">

                <strong>
                  {payment.tenant_name ||
                    "Unknown Tenant"}
                </strong>

                <span>
                  Payment #{payment.id}
                </span>

              </div>


              <div className="payment-unit">
                {payment.unit_number || "—"}
              </div>


              <div className="payment-date">
                {payment.due_date || "—"}
              </div>


              <div className="payment-amount">
                ₹
                {Number(
                  payment.amount || 0
                ).toLocaleString("en-IN")}
              </div>


              <div className="payment-method">
                {payment.payment_method
                  ? payment.payment_method
                      .replace("_", " ")
                  : "—"}
              </div>


              <div>

                <span
                  className={`status-badge ${
                    payment.status?.toLowerCase()
                  }`}
                >
                  {payment.status || "Unknown"}
                </span>

              </div>

            </div>

          ))}

        </div>

      )}

  </div>


  {/* ADD PAYMENT MODAL */}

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
              NEW PAYMENT
            </p>

            <h2>
              Add Payment
            </h2>

            <p>
              Record a rent payment for a lease.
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

          {/* LEASE */}

          <div className="form-field">

            <label htmlFor="lease">
              Lease
            </label>

            <select
              id="lease"
              name="lease"
              value={formData.lease}
              onChange={handleInputChange}
              required
            >

              <option value="">
                Select lease
              </option>

              {leases.map((lease) => (

                <option
                  key={lease.id}
                  value={lease.id}
                >
                  {lease.tenant_name ||
                    "Unknown Tenant"}{" "}
                  —{" "}
                  {lease.unit_number ||
                    "Unknown Unit"}{" "}
                  — ₹
                  {Number(
                    lease.monthly_rent || 0
                  ).toLocaleString("en-IN")}
                </option>

              ))}

            </select>

          </div>


          {/* AMOUNT */}

          <div className="form-field">

            <label htmlFor="amount">
              Amount
            </label>

            <input
              id="amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleInputChange}
              placeholder="15000"
              required
            />

          </div>


          {/* DATES */}

          <div className="form-grid">

            <div className="form-field">

              <label htmlFor="due_date">
                Due date
              </label>

              <input
                id="due_date"
                name="due_date"
                type="date"
                value={formData.due_date}
                onChange={handleInputChange}
                required
              />

            </div>


            <div className="form-field">

              <label htmlFor="payment_date">
                Payment date
              </label>

              <input
                id="payment_date"
                name="payment_date"
                type="date"
                value={formData.payment_date}
                onChange={handleInputChange}
              />

            </div>

          </div>


          {/* STATUS / METHOD */}

          <div className="form-grid">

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

                <option value="PENDING">
                  Pending
                </option>

                <option value="PAID">
                  Paid
                </option>

                <option value="OVERDUE">
                  Overdue
                </option>

              </select>

            </div>


            <div className="form-field">

              <label htmlFor="payment_method">
                Payment method
              </label>

              <select
                id="payment_method"
                name="payment_method"
                value={formData.payment_method}
                onChange={handleInputChange}
              >

                <option value="">
                  Select method
                </option>

                <option value="UPI">
                  UPI
                </option>

                <option value="BANK_TRANSFER">
                  Bank Transfer
                </option>

                <option value="CARD">
                  Card
                </option>

                <option value="CASH">
                  Cash
                </option>

              </select>

            </div>

          </div>


          {/* TRANSACTION REFERENCE */}

          <div className="form-field">

            <label htmlFor="transaction_reference">
              Transaction reference
            </label>

            <input
              id="transaction_reference"
              name="transaction_reference"
              type="text"
              value={
                formData.transaction_reference
              }
              onChange={handleInputChange}
              placeholder="Optional"
            />

          </div>


          {/* NOTES */}

          <div className="form-field">

            <label htmlFor="notes">
              Notes
            </label>

            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Optional payment notes"
              rows="3"
            />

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
                : "Add Payment"}
            </button>

          </div>

        </form>

      </div>

    </div>

  )}

</div>


);
}

export default Payments;
