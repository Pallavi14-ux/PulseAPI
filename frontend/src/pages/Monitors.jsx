import {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import {
  Plus,
  Search,
  Globe,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle
} from "lucide-react";

import {
  getMonitors,
  createMonitor,
  updateMonitor,
  deleteMonitor,
  checkMonitor
} from "../api/monitorApi";

import MonitorForm from "../components/MonitorForm";
import MonitorCard from "../components/MonitorCard";
import ConfirmDialog from "../components/ConfirmDialog";

import "../styles/dashboard.css";
import "../styles/monitors.css";

const Monitors = () => {

  const [monitors, setMonitors] = useState([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingMonitor, setEditingMonitor] =
    useState(null);

  const [deletingMonitor, setDeletingMonitor] =
    useState(null);

  const [deleting, setDeleting] = useState(false);

  const [busyIds, setBusyIds] = useState([]);

  const requestRef = useRef(null);

  const fetchMonitors = useCallback(async () => {

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setRefreshing(true);
    setError("");

    try {

      const data = await getMonitors(
        page,
        9,
        controller.signal
      );

      if (controller.signal.aborted) return;

      const lastPage = Math.max(
        data.totalPages || 0,
        1
      );

      if (page > lastPage) {
        setPage(lastPage);
        return;
      }

      setMonitors(data.monitors || []);
      setTotalPages(lastPage);
      setTotal(data.total || 0);

    } catch (error) {

      if (controller.signal.aborted) return;

      setError(
        error.response?.data?.message ||
        "Unable to load monitors."
      );

    } finally {

      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }

    }

  }, [page]);

  useEffect(() => {

    fetchMonitors();

    const interval = setInterval(
      fetchMonitors,
      60000
    );

    return () => {
      clearInterval(interval);
      requestRef.current?.abort();
    };

  }, [fetchMonitors]);

  useEffect(() => {

    if (!success) return;

    const timeout = setTimeout(
      () => setSuccess(""),
      4000
    );

    return () => clearTimeout(timeout);

  }, [success]);

  const openAddForm = () => {
    setEditingMonitor(null);
    setShowForm(true);
  };

  const openEditForm = (monitor) => {
    setEditingMonitor(monitor);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingMonitor(null);
  };

  const handleSave = async (data) => {

    setError("");

    if (editingMonitor) {

      await updateMonitor(
        editingMonitor._id,
        data
      );

      setSuccess("Monitor updated successfully.");

    } else {

      await createMonitor(data);

      setSuccess("Monitor created successfully.");

    }

    if (!editingMonitor && page !== 1) {
      setPage(1);
    } else {
      await fetchMonitors();
    }
  };

  const handleDelete = async () => {

    if (!deletingMonitor) return;

    setDeleting(true);
    setError("");

    try {

      await deleteMonitor(deletingMonitor._id);

      setDeletingMonitor(null);

      setSuccess("Monitor deleted successfully.");

      await fetchMonitors();

    } catch (error) {

      setDeletingMonitor(null);

      setError(
        error.response?.data?.message ||
        "Unable to delete monitor."
      );

    } finally {
      setDeleting(false);
    }
  };

  const handleCheck = async (id) => {

    setBusyIds((previous) => [...previous, id]);

    setError("");

    try {

      const data = await checkMonitor(id);

      setSuccess(
        `Health check completed: ${
          data.monitor.status
        }`
      );

      await fetchMonitors();

    } catch (error) {

      setError(
        error.response?.data?.message ||
        "Health check failed."
      );

    } finally {

      setBusyIds((previous) =>
        previous.filter((item) => item !== id)
      );

    }
  };

  const handleToggle = async (monitor) => {

    setBusyIds((previous) => [
      ...previous,
      monitor._id
    ]);

    setError("");

    try {

      await updateMonitor(monitor._id, {
        isActive: !monitor.isActive
      });

      setSuccess(
        monitor.isActive
          ? "Automatic monitoring paused."
          : "Automatic monitoring resumed."
      );

      await fetchMonitors();

    } catch (error) {

      setError(
        error.response?.data?.message ||
        "Unable to update monitoring status."
      );

    } finally {

      setBusyIds((previous) =>
        previous.filter(
          (id) => id !== monitor._id
        )
      );

    }
  };

  const filteredMonitors = monitors.filter(
    (monitor) => {

      const query = search.trim().toLowerCase();

      const matchesSearch =
        monitor.name.toLowerCase().includes(query) ||
        monitor.url.toLowerCase().includes(query);

      let matchesStatus = true;

      if (statusFilter === "PAUSED") {
        matchesStatus = !monitor.isActive;
      } else if (statusFilter === "ACTIVE") {
        matchesStatus = monitor.isActive;
      } else if (statusFilter !== "ALL") {
        matchesStatus =
          monitor.status === statusFilter;
      }

      return matchesSearch && matchesStatus;

    }
  );

  return (
    <div className="monitors-page">

      <div className="page-header">

        <div>
          <h1>API Monitors</h1>

          <p>
            Manage and monitor your API endpoints.
          </p>
        </div>

        <div className="dashboard-actions">

          <button
            className="secondary-button"
            onClick={fetchMonitors}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={
                refreshing ? "refresh-spinning" : ""
              }
            />

            Refresh
          </button>

          <button
            className="primary-button"
            onClick={openAddForm}
          >
            <Plus size={18} />

            Add Monitor
          </button>

        </div>

      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message" role="status">
          <CheckCircle size={18} />

          {success}
        </div>
      )}

      <div className="monitor-toolbar">

        <div className="monitor-search">

          <Search size={18} />

          <input
            type="search"
            placeholder="Search monitors..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            aria-label="Search current page"
          />

        </div>

        <select
          className="monitor-filter"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          aria-label="Filter monitor status"
        >
          <option value="ALL">All statuses</option>
          <option value="UP">Online</option>
          <option value="DOWN">Offline</option>
          <option value="PENDING">Pending</option>
          <option value="ACTIVE">Active</option>
          <option value="PAUSED">Paused</option>
        </select>

      </div>

      <div className="monitor-count">
        {total} total monitor{total !== 1 ? "s" : ""}
        {" · "}
        Search and filters apply to the current page.
      </div>

      {loading ? (

        <div className="dashboard-loader">

          <div className="spinner"></div>

          <p>Loading monitors...</p>

        </div>

      ) : filteredMonitors.length === 0 ? (

        <div className="content-card">

          <div className="placeholder-content">

            <Globe size={55} />

            <h2>
              {error
                ? "Unable to display monitors"
                : total === 0
                  ? "No monitors yet"
                  : "No matching monitors"}
            </h2>

            <p>
              {error
                ? "Try refreshing the page."
                : total === 0
                  ? "Add your first API endpoint to start monitoring."
                  : "Try changing your search or status filter."}
            </p>

            {!error && total === 0 && (
              <button
                className="primary-button"
                onClick={openAddForm}
              >
                <Plus size={18} />

                Add Monitor
              </button>
            )}

          </div>

        </div>

      ) : (

        <div className="monitors-grid">

          {filteredMonitors.map((monitor) => (

            <MonitorCard
              key={monitor._id}
              monitor={monitor}
              onEdit={openEditForm}
              onDelete={setDeletingMonitor}
              onCheck={handleCheck}
              onToggle={handleToggle}
              busy={busyIds.includes(monitor._id)}
            />

          ))}

        </div>

      )}

      {totalPages > 1 && (

        <div className="pagination">

          <button
            className="secondary-button"
            disabled={page === 1 || refreshing}
            onClick={() =>
              setPage((previous) => previous - 1)
            }
          >
            <ChevronLeft size={17} />

            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="secondary-button"
            disabled={
              page >= totalPages || refreshing
            }
            onClick={() =>
              setPage((previous) => previous + 1)
            }
          >
            Next

            <ChevronRight size={17} />
          </button>

        </div>

      )}

      {showForm && (
        <MonitorForm
          monitor={editingMonitor}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

      {deletingMonitor && (
        <ConfirmDialog
          title="Delete Monitor?"
          message={
            `Are you sure you want to delete "${deletingMonitor.name}"? This action cannot be undone.`
          }
          onConfirm={handleDelete}
          onCancel={() => setDeletingMonitor(null)}
          loading={deleting}
        />
      )}

    </div>
  );
};

export default Monitors;