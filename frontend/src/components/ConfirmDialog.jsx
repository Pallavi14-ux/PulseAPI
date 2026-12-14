import { AlertTriangle } from "lucide-react";

const ConfirmDialog = ({
  title,
  message,
  onConfirm,
  onCancel,
  loading
}) => {

  return (
    <div className="modal-overlay">

      <div
        className="modal-card confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >

        <div className="delete-icon">
          <AlertTriangle size={30} />
        </div>

        <h2 id="confirm-title">{title}</h2>

        <p>{message}</p>

        <div className="modal-actions">

          <button
            className="secondary-button"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            className="danger-button"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </button>

        </div>

      </div>

    </div>
  );
};

export default ConfirmDialog;