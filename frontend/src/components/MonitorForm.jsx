import { useState } from "react";
import { X, Globe } from "lucide-react";

const allowedHosts = [
  "api.github.com",
  "jsonplaceholder.typicode.com",
  "dummyjson.com",
  "httpbin.org"
];

const MonitorForm = ({
  monitor,
  onClose,
  onSave
}) => {

  const [form, setForm] = useState({
    name: monitor?.name || "",
    url: monitor?.url || "",
    method: monitor?.method || "GET",
    interval: monitor?.interval || 5,
    isActive: monitor?.isActive ?? true
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] =
    useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } =
      e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : name === "interval"
            ? Number(value)
            : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Monitor name is required.");
      return;
    }

    try {
      const url = new URL(form.url.trim());

      if (
        url.protocol !== "https:" ||
        !allowedHosts.includes(url.hostname) ||
        url.username ||
        url.password ||
        (url.port && url.port !== "443")
      ) {
        setError(
          "Please enter a supported public HTTPS API URL."
        );
        return;
      }

    } catch {
      setError("Please enter a valid API URL.");
      return;
    }

    setSubmitting(true);

    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        url: form.url.trim()
      });

      onClose();

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to save monitor."
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">

      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="monitor-form-title"
      >

        <div className="modal-header">

          <div>
            <h2 id="monitor-form-title">
              {monitor
                ? "Edit Monitor"
                : "Add New Monitor"}
            </h2>

            <p>
              Configure an API endpoint for monitoring.
            </p>
          </div>

          <button
            className="icon-button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close form"
          >
            <X size={22} />
          </button>

        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label htmlFor="monitor-name">
              Monitor Name
            </label>

            <input
              id="monitor-name"
              className="monitor-input"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. GitHub API"
              maxLength={100}
              required
            />

          </div>

          <div className="form-group">

            <label htmlFor="monitor-url">
              API URL
            </label>

            <input
              id="monitor-url"
              className="monitor-input"
              type="url"
              name="url"
              value={form.url}
              onChange={handleChange}
              placeholder="https://api.github.com"
              maxLength={2048}
              required
            />

            <div className="supported-apis">

              <Globe size={15} />

              <div>
                <strong>Supported API hosts</strong>

                <p>
                  api.github.com,
                  jsonplaceholder.typicode.com,
                  dummyjson.com, httpbin.org
                </p>
              </div>

            </div>

          </div>

          <div className="form-grid">

            <div className="form-group">

              <label htmlFor="monitor-method">
                HTTP Method
              </label>

              <select
                id="monitor-method"
                className="monitor-input"
                name="method"
                value={form.method}
                onChange={handleChange}
              >
                <option value="GET">GET</option>
                <option value="HEAD">HEAD</option>
              </select>

            </div>

            <div className="form-group">

              <label htmlFor="monitor-interval">
                Check Interval
              </label>

              <select
                id="monitor-interval"
                className="monitor-input"
                name="interval"
                value={form.interval}
                onChange={handleChange}
              >
                {[1, 5, 10, 15, 30, 60].map(
                  (minutes) => (
                    <option
                      key={minutes}
                      value={minutes}
                    >
                      {minutes} minute
                      {minutes !== 1 ? "s" : ""}
                    </option>
                  )
                )}
              </select>

            </div>

          </div>

          <label className="checkbox-field">

            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
            />

            Enable automatic monitoring

          </label>

          <div className="modal-actions">

            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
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
                ? "Saving..."
                : monitor
                  ? "Save Changes"
                  : "Create Monitor"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default MonitorForm;