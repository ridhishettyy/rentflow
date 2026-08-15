import { useEffect, useState } from "react";
import {
  Building2,
  Home,
  Plus,
  MapPin,
  ChevronRight,
  X,
} from "lucide-react";

function Properties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);

const [unitFormData, setUnitFormData] = useState({
  unit_number: "",
  monthly_rent: "",
});

const [unitSubmitting, setUnitSubmitting] = useState(false);
const [unitFormError, setUnitFormError] = useState("");













  const [formData, setFormData] = useState({
    name: "",
    address: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        "http://127.0.0.1:8000/api/properties/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load properties.");
      }

      const data = await response.json();

      setProperties(data.results || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddProperty = async (event) => {
    event.preventDefault();

    setFormError("");

    if (!formData.name.trim() || !formData.address.trim()) {
      setFormError("Please fill in both fields.");
      return;
    }

    try {
      setSubmitting(true);

      const token = localStorage.getItem("access_token");

      const meResponse = await fetch(
        "http://127.0.0.1:8000/api/auth/me/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!meResponse.ok) {
        throw new Error("Unable to identify the logged-in user.");
      }

      const currentUser = await meResponse.json();

      const response = await fetch(
        "http://127.0.0.1:8000/api/properties/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            address: formData.address.trim(),
            owner: 2,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message =
          data.detail ||
          data.owner?.[0] ||
          data.name?.[0] ||
          data.address?.[0] ||
          "Unable to create property.";

        throw new Error(message);
      }

      setProperties((previous) => [
        ...previous,
        data,
      ]);

      setFormData({
        name: "",
        address: "",
      });

      setShowModal(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };
  
  const handleUnitInputChange = (event) => {
  const { name, value } = event.target;

  setUnitFormData((previous) => ({
    ...previous,
    [name]: value,
  }));
};

const handleAddUnit = async (event) => {
  event.preventDefault();

  setUnitFormError("");

  if (
    !unitFormData.unit_number.trim() ||
    !unitFormData.monthly_rent
  ) {
    setUnitFormError(
      "Please enter the unit number and monthly rent."
    );
    return;
  }

  try {
    setUnitSubmitting(true);

    const token = localStorage.getItem("access_token");

    const response = await fetch(
      "http://127.0.0.1:8000/api/units/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          property: selectedProperty.id,
          unit_number: unitFormData.unit_number.trim(),
          monthly_rent: unitFormData.monthly_rent,
          status: "VACANT",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const message =
        data.detail ||
        data.property?.[0] ||
        data.unit_number?.[0] ||
        data.monthly_rent?.[0] ||
        "Unable to create unit.";

      throw new Error(message);
    }

    setProperties((previous) =>
      previous.map((property) => {
        if (property.id !== selectedProperty.id) {
          return property;
        }

        return {
          ...property,
          units: [
            ...(property.units || []),
            data,
          ],
        };
      })
    );

    setUnitFormData({
      unit_number: "",
      monthly_rent: "",
    });

    setSelectedProperty(null);
  } catch (err) {
    setUnitFormError(err.message);
  } finally {
    setUnitSubmitting(false);
  }
};

  const closeModal = () => {
    if (submitting) return;

    setShowModal(false);
    setFormError("");

    setFormData({
      name: "",
      address: "",
    });
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <p className="dashboard-subtitle">
          Loading properties...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="login-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard-page">

        <div className="page-header">
          <div>
            <p className="eyebrow">PORTFOLIO</p>

            <h1>Properties</h1>

            <p className="dashboard-subtitle">
              Manage your properties and units.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => {
              setFormError("");
              setShowModal(true);
            }}
          >
            <Plus size={17} />
            Add property
          </button>
        </div>

        <div className="property-count">
          {properties.length}{" "}
          {properties.length === 1
            ? "property"
            : "properties"}
        </div>

        <div className="properties-list">

          {properties.map((property) => {
            const units = property.units || [];

            const occupied = units.filter(
              (unit) => unit.status === "OCCUPIED"
            ).length;

            return (
              <div
                className="property-card"
                key={property.id}
              >

                <div className="property-card-header">

                  <div className="property-title">

                    <div className="property-icon">
                      <Building2 size={19} />
                    </div>

                    <div>
                      <h2>{property.name}</h2>

                      <div className="property-location">
                        <MapPin size={12} />
                        {property.address}
                      </div>
                    </div>

                  </div>

                  <ChevronRight
                    size={18}
                    className="property-arrow"
                  />

                </div>

                <div className="property-divider" />

                <div className="property-stats">

                  <div className="property-stat">
                    <div className="property-stat-icon">
                      <Home size={15} />
                    </div>

                    <div>
                      <span>Units</span>
                      <strong>{units.length}</strong>
                    </div>
                  </div>

                  <div className="property-stat">
                    <div>
                      <span>Occupied</span>
                      <strong>{occupied}</strong>
                    </div>
                  </div>

                  <div className="property-stat">
                    <div>
                      <span>Vacant</span>
                      <strong>
                        {units.length - occupied}
                      </strong>
                    </div>
                  </div>

                </div>
                <div className="property-actions">
  <button
    className="add-unit-button"
    onClick={() => {
      setSelectedProperty(property);
      setUnitFormError("");
    }}
  >
    <Plus size={14} />
    Add unit
  </button>
</div>

                {units.length > 0 && (
                  <div className="unit-list">

                    {units.map((unit) => (
                      <div
                        className="unit-row"
                        key={unit.id}
                      >

                        <div>
                          <strong>
                            {unit.unit_number}
                          </strong>

                          <span>
                            ₹{Number(
                              unit.monthly_rent
                            ).toLocaleString("en-IN")}
                            /month
                          </span>
                        </div>

                        <span
                          className={
                            unit.status === "OCCUPIED"
                              ? "status occupied"
                              : "status vacant"
                          }
                        >
                          {unit.status}
                        </span>

                      </div>
                    ))}

                  </div>
                )}

              </div>
            );
          })}

        </div>

      </div>

      {showModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="modal">

            <div className="modal-header">

              <div>
                <p className="eyebrow">PORTFOLIO</p>
                <h2>Add property</h2>
              </div>

              <button
                className="modal-close"
                onClick={closeModal}
                disabled={submitting}
              >
                <X size={18} />
              </button>

            </div>

            <form onSubmit={handleAddProperty}>

              <div className="form-group">
                <label htmlFor="property-name">
                  Property name
                </label>

                <input
                  id="property-name"
                  name="name"
                  type="text"
                  placeholder="e.g. Green Valley Apartments"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="property-address">
                  Address
                </label>

                <input
                  id="property-address"
                  name="address"
                  type="text"
                  placeholder="e.g. Kuvempunagar, Mysuru"
                  value={formData.address}
                  onChange={handleInputChange}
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
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Adding..."
                    : "Add property"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}
      {selectedProperty && (
  <div
    className="modal-overlay"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) {
        setSelectedProperty(null);
      }
    }}
  >
    <div className="modal">

      <div className="modal-header">

        <div>
          <p className="eyebrow">UNIT</p>

          <h2>Add unit</h2>

          <p className="modal-description">
            {selectedProperty.name}
          </p>
        </div>

        <button
          className="modal-close"
          onClick={() => setSelectedProperty(null)}
          disabled={unitSubmitting}
        >
          <X size={18} />
        </button>

      </div>

      <form onSubmit={handleAddUnit}>

        <div className="form-group">
          <label htmlFor="unit-number">
            Unit number
          </label>

          <input
            id="unit-number"
            name="unit_number"
            type="text"
            placeholder="e.g. A-103"
            value={unitFormData.unit_number}
            onChange={handleUnitInputChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="monthly-rent">
            Monthly rent
          </label>

          <input
            id="monthly-rent"
            name="monthly_rent"
            type="number"
            min="1"
            placeholder="e.g. 18000"
            value={unitFormData.monthly_rent}
            onChange={handleUnitInputChange}
          />
        </div>

        {unitFormError && (
          <div className="form-error">
            {unitFormError}
          </div>
        )}

        <div className="modal-actions">

          <button
            type="button"
            className="secondary-button"
            onClick={() => setSelectedProperty(null)}
            disabled={unitSubmitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={unitSubmitting}
          >
            {unitSubmitting
              ? "Adding..."
              : "Add unit"}
          </button>

        </div>

      </form>

    </div>
  </div>
)}
    </>
  );
}

export default Properties;