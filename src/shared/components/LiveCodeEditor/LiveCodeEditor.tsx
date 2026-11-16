import { useEffect, useMemo, useState, type ReactNode } from "react";
import clsx from "clsx";
import type { LiveCodeEditorProps } from "./LiveCodeEditor.types";
import "./LiveCodeEditor.css";

export function LiveCodeEditor({
  open,
  title,
  subtitle,
  tabs,
  defaultTabId,
  onClose,
}: LiveCodeEditorProps) {
  const [activeTabId, setActiveTabId] = useState<string>(
    () => defaultTabId ?? tabs[0]?.id ?? ""
  );

  const [codeByTab, setCodeByTab] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    tabs.forEach((tab) => {
      initial[tab.id] = tab.initialCode;
    });
    return initial;
  });

  const [copied, setCopied] = useState(false);

  // Sync code map when tabs change externally while modal opens
  useEffect(() => {
    if (!open) return;
    setCodeByTab((prev) => {
      const next = { ...prev };
      tabs.forEach((tab) => {
        if (next[tab.id] === undefined) {
          next[tab.id] = tab.initialCode;
        }
      });
      return next;
    });
    if (defaultTabId && tabs.some((t) => t.id === defaultTabId)) {
      setActiveTabId(defaultTabId);
    } else if (!tabs.some((t) => t.id === activeTabId) && tabs[0]) {
      setActiveTabId(tabs[0].id);
    }
  }, [open, tabs, defaultTabId, activeTabId]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const currentTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  const currentCode = currentTab
    ? codeByTab[currentTab.id] ?? currentTab.initialCode
    : "";

  const previewEvaluation = useMemo<{
    node: ReactNode;
    error: string | null;
  }>(() => {
    if (!currentTab) {
      return { node: null, error: null };
    }
    try {
      const rendered = currentTab.renderPreview(currentCode);
      return { node: rendered, error: null };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to parse or render code.";
      return { node: null, error: message };
    }
  }, [currentTab, currentCode]);

  if (!open || !currentTab) {
    return null;
  }

  const handleReset = () => {
    setCodeByTab((prev) => ({
      ...prev,
      [currentTab.id]: currentTab.initialCode,
    }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div
      className="ff-live-editor-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="ff-live-editor">
        <div className="ff-live-editor__header">
          <div className="ff-live-editor__title-group">
            <h2 className="ff-live-editor__title">{title}</h2>
            {subtitle && (
              <p className="ff-live-editor__subtitle">{subtitle}</p>
            )}
          </div>

          <div className="ff-live-editor__toolbar">
            {tabs.length > 1 && (
              <div className="ff-live-editor__tabs" role="tablist">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === currentTab.id}
                    className={clsx(
                      "ff-live-editor__tab",
                      tab.id === currentTab.id && "ff-live-editor__tab--active"
                    )}
                    onClick={() => setActiveTabId(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className="ff-live-editor__action-btn"
              onClick={handleReset}
            >
              Reset Code
            </button>

            <button
              type="button"
              className="ff-live-editor__action-btn"
              onClick={handleCopy}
            >
              {copied ? "Copied!" : "Copy Code"}
            </button>

            <button
              type="button"
              className="ff-live-editor__close-btn"
              onClick={onClose}
            >
              Close Editor
            </button>
          </div>
        </div>

        <div className="ff-live-editor__body">
          <div className="ff-live-editor__pane ff-live-editor__pane--code">
            <div className="ff-live-editor__pane-bar ff-live-editor__pane-bar--code">
              <span>Editable Source ({currentTab.label})</span>
              <span className="ff-live-editor__badge">{currentTab.language}</span>
            </div>

            <textarea
              className="ff-live-editor__textarea"
              value={currentCode}
              spellCheck={false}
              aria-label="Editable code"
              onChange={(e) => {
                const val = e.target.value;
                setCodeByTab((prev) => ({
                  ...prev,
                  [currentTab.id]: val,
                }));
              }}
            />

            {previewEvaluation.error && (
              <div className="ff-live-editor__error-banner" role="alert">
                Syntax / Configuration Error: {previewEvaluation.error}
              </div>
            )}
          </div>

          <div className="ff-live-editor__pane ff-live-editor__pane--preview">
            <div className="ff-live-editor__pane-bar ff-live-editor__pane-bar--preview">
              <span>Live Rendered Result</span>
              <span className="ff-live-editor__badge ff-live-editor__badge--live">
                Instant Sync
              </span>
            </div>

            <div className="ff-live-editor__preview-scroll">
              <div className="ff-live-editor__preview-card">
                {previewEvaluation.node}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LiveCodeEditor;