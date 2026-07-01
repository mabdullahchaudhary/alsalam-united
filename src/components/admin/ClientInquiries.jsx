import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CalendarBlank,
  CaretDown,
  Check,
  ArrowCounterClockwise,
  Trash,
  Envelope,
  PhoneCall,
} from "@phosphor-icons/react";
import api from "../../config/api";

const ClientInquiries = ({ onUpdateInquiries }) => {
  const { t } = useTranslation();
  const [inquiries, setInquiries] = useState([]);
  const [expandedMsg, setExpandedMsg] = useState(null);

  const fetchMessages = (signal) => {
    fetch(api.url(api.endpoints.contactGetMessages), { signal })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          setInquiries(data.data);
          if (onUpdateInquiries) onUpdateInquiries(data.data.length);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err);
      });
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(controller.signal);
    return () => controller.abort();
  }, []);

  const handleDeleteMessage = async (e, id) => {
    e.stopPropagation();
    if (
      !window.confirm(
        t(
          "admin.inquiries.confirm_delete",
          "Are you sure you want to permanently delete this inquiry?",
        ),
      )
    )
      return;

    try {
      const res = await fetch(api.url(api.endpoints.contactDeleteMessage), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.status === "success") {
        setInquiries(inquiries.filter((msg) => msg.id !== id));
        if (onUpdateInquiries) onUpdateInquiries(inquiries.length - 1);
      }
    } catch (err) {
      console.error("Error deleting message", err);
    }
  };

  const handleToggleStatus = async (e, id, currentStatus) => {
    e.stopPropagation();
    const nextStatus = currentStatus === "read" ? "unread" : "read";

    try {
      const res = await fetch(api.url(api.endpoints.contactUpdateStatus), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const data = await res.json();
      if (data.status === "success") {
        setInquiries(
          inquiries.map((msg) =>
            msg.id === id ? { ...msg, status: nextStatus } : msg,
          ),
        );
      }
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  return (
    <div className="animate-fade-in text-start flex flex-col gap-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-gray-500 font-bold text-xs uppercase tracking-widest">
          {t("admin.inquiries.title", "Inbox Messages")}
        </h2>
        <div className="bg-gray-100 border border-gray-200 text-gray-600 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest">
          {t("admin.inquiries.total", "Total")}: {inquiries.length}
        </div>
      </div>

      {/* Inbox List Container */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        {inquiries.length === 0 ? (
          <div className="p-10 text-center text-[11px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">
            {t(
              "admin.inquiries.empty",
              "No inquiries have been submitted yet.",
            )}
          </div>
        ) : (
          inquiries.map((msg) => {
            const isRead = msg.status === "read";
            const isExpanded = expandedMsg === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex flex-col border-b border-gray-100 last:border-0 transition-colors ${
                  isRead ? "bg-white" : "bg-gray-50/50"
                }`}
              >
                {/* Inbox Row Header */}
                <div
                  onClick={() => setExpandedMsg(isExpanded ? null : msg.id)}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-gray-100/50 transition-colors outline-none`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs shrink-0 transition-colors ${
                        isRead
                          ? "bg-gray-100 text-gray-400"
                          : "bg-gray-900 text-white"
                      }`}
                    >
                      {msg.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate text-[13px] transition-colors ${
                          isRead
                            ? "font-bold text-gray-600"
                            : "font-black text-gray-900"
                        }`}
                      >
                        {msg.full_name}
                      </div>
                      <div className="truncate text-[11px] font-medium text-gray-500">
                        {msg.subject}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto mt-2 sm:mt-0 shrink-0">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      <CalendarBlank size={12} weight="bold" />
                      {new Date(msg.created_at).toLocaleDateString()}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) =>
                          handleToggleStatus(e, msg.id, msg.status)
                        }
                        className={`p-1.5 rounded-md border transition-colors cursor-pointer outline-none bg-white ${
                          isRead
                            ? "border-gray-200 text-gray-400 hover:border-yellow-400 hover:text-yellow-600"
                            : "border-gray-200 text-gray-600 hover:border-green-500 hover:text-green-600"
                        }`}
                        title={isRead ? "Mark as unread" : "Mark as read"}
                      >
                        {isRead ? (
                          <ArrowCounterClockwise size={14} weight="bold" />
                        ) : (
                          <Check size={14} weight="bold" />
                        )}
                      </button>

                      <button
                        onClick={(e) => handleDeleteMessage(e, msg.id)}
                        className="p-1.5 rounded-md border border-gray-200 bg-white text-gray-400 hover:border-red-500 hover:text-red-500 transition-colors cursor-pointer outline-none"
                        title="Delete inquiry"
                      >
                        <Trash size={14} weight="bold" />
                      </button>

                      <CaretDown
                        size={14}
                        weight="bold"
                        className={`text-gray-400 transition-transform ms-1 hidden sm:block ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Expanded Content Area */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-gray-100 bg-gray-50/50 animate-fade-in">
                    <div className="flex flex-wrap gap-4 mb-4 border-b border-gray-200/60 pb-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-600">
                        <Envelope
                          size={14}
                          weight="duotone"
                          className="text-gray-400"
                        />
                        <a
                          href={`mailto:${msg.email}`}
                          className="hover:text-primary outline-none transition-colors"
                          dir="ltr"
                        >
                          {msg.email}
                        </a>
                      </div>
                      {msg.phone && (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-600">
                          <PhoneCall
                            size={14}
                            weight="duotone"
                            className="text-gray-400"
                          />
                          <a
                            href={`tel:${msg.phone}`}
                            className="hover:text-primary outline-none transition-colors"
                            dir="ltr"
                          >
                            {msg.phone}
                          </a>
                        </div>
                      )}
                    </div>

                    <div>
                      <h5 className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                        {t("admin.inquiries.msg_body", "Message Body")}
                      </h5>
                      <p
                        className={`text-[13px] font-medium leading-relaxed whitespace-pre-wrap ${
                          isRead ? "text-gray-500" : "text-gray-800"
                        }`}
                      >
                        {msg.message}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ClientInquiries;
