export default function RowMenu({
  open,
  onClose,
  onRename,
  onMoveToBin,
  onDownload,
  canDownload = true,
  onShare,
  canShare,
  item,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div onClick={onClose} className="absolute inset-0 bg-black/30 dark:bg-black/50" />
      <div className="relative z-50 w-72 max-w-xs rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-xl">
        <div className="divide-y divide-black/10 dark:divide-white/10">
          <MenuItem
            label="Download"
            disabled={!canDownload}
            onClick={() => {
              onDownload?.(item);
              onClose();
            }}
          />
          <MenuItem label="Rename" onClick={() => { onRename?.(); onClose(); }} />
          <MenuItem
            label="Share"
            disabled={!canShare}
            onClick={() => {
              onShare?.(item);
              onClose();
            }}
          />
          <MenuItem label="Organise" disabled />
          <MenuItem label="File information" disabled />
          <MenuItem
            label="Move to bin"
            danger
            onClick={() => {
              onMoveToBin?.();
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}

function MenuItem({ label, onClick, disabled, danger }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`w-full text-left px-3 py-2 text-sm 
        hover:bg-black/5 dark:hover:bg-white/10
        ${danger ? "text-red-600" : ""}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {label}
    </button>
  );
}
