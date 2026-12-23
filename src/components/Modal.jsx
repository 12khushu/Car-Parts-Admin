import { useEffect, useRef } from "react";
import Button from "./Button";

const modalStack = [];

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "max-w-2xl",
  role = "dialog",
}) {
  const panelRef = useRef(null);
 const idRef = useRef(Symbol("modal"));
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  

  useEffect(() => {
    if (isOpen) return;

    const modalId = idRef.current;
    modalStack.push(modalId);
    const prevFocus = document.activeElement;

    // Focus first focusable element inside modal
    const focusables = panelRef.current?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    function handleKeyDown(e) {
      const isTopModal = modalStack[modalStack.length - 1] === modalId;
      if (!isTopModal) return;

      if (e.key === "Escape") {
        e.stopPropagation();
       onCloseRef.current();
      } else if (e.key === "Tab" && focusables?.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const idx = modalStack.lastIndexOf(modalId);
      if (idx !== -1) modalStack.splice(idx, 1);
      prevFocus?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        className={`w-full ${maxWidth} rounded-xl bg-white border border-[#BEC9C7] shadow-xl overflow-hidden`}
      >
        <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#BEC9C7]">
          <div>
            <h2 className="text-lg font-semibold text-[#191C1C]">{title}</h2>
            {description && <p className="text-xs text-[#3F4947] mt-0.5">{description}</p>}
          </div>
          <Button variant="icon" aria-label="Close dialog" onClick={onClose}>
            ✕
          </Button>
        </header>

        <div className="p-6 max-h-[75vh] overflow-y-auto">{children}</div>

        {footer && (
          <footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#BEC9C7] bg-[#F2F4F3]">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}