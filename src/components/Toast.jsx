import { useFolders } from "../context/FoldersContext";
import { ImSpinner2 } from "react-icons/im";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

export default function Toast() {
  const { toast } = useFolders();
  if (!toast) return null;

  // choose color & icon
  let bg = "bg-black text-white";
  let icon = null;

  if (toast.status === "loading") {
    bg = "bg-blue-500 text-white";
    icon = <ImSpinner2 className="animate-spin" />;
  } else if (toast.status === "success") {
    bg = "bg-green-500 text-white";
    icon = <FaCheckCircle />;
  } else if (toast.status === "error") {
    bg = "bg-red-500 text-white";
    icon = <FaTimesCircle />;
  }

  return (
    <div
      className={`fixed bottom-4 right-4 rounded-xl px-4 py-3 shadow-lg flex items-center gap-2 ${bg}`}
    >
      {icon}
      <span>{toast.msg}</span>
    </div>
  );
}
