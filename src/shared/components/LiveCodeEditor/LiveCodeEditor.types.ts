import type { ReactNode } from "react";

export interface LiveCodeTab {
  /**
   * Unique identifier for the tab (e.g. "json", "jsx", "tsx").
   */
  id: string;

  /**
   * Display label rendered in the editor tab bar.
   */
  label: string;

  /**
   * Language hint badge (e.g. "JSON", "TSX").
   */
  language: string;

  /**
   * Initial code string when the editor opens or resets.
   */
  initialCode: string;

  /**
   * Renders the live preview from the current code string.
   * Throwing an Error inside renderPreview displays a formatted diagnostic banner
   * while preserving the last valid preview or showing the error state cleanly.
   */
  renderPreview: (code: string) => ReactNode;
}

export interface LiveCodeEditorProps {
  /**
   * Controls modal visibility.
   */
  open: boolean;

  /**
   * Title displayed in the top bar of the W3Schools-style editor window.
   */
  title: string;

  /**
   * Optional subtitle or description shown in the header.
   */
  subtitle?: string;

  /**
   * One or more editable code tabs (e.g., JSON Schema + Code-First JSX).
   */
  tabs: LiveCodeTab[];

  /**
   * Optional initial active tab ID. Defaults to the first tab's ID.
   */
  defaultTabId?: string;

  /**
   * Callback invoked when the user closes the editor window.
   */
  onClose: () => void;
}