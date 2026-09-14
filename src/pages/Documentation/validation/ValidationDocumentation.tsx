import { getDocumentationContent } from "@/shared/lib/documentation/documentationLoader";

import MarkdownRenderer from "@/shared/components/MarkdownRenderer";

import "./ValidationDocumentation.css";

export default function ValidationDocumentation() {
  const documentation =
    getDocumentationContent("validation/overview.md");

  return (
    <div className="ff-validation-docs-page">
      <div className="ff-validation-docs-page__content">
        {documentation ? (
          <MarkdownRenderer content={documentation} />
        ) : (
          <p className="ff-validation-docs-page__empty">
            Validation documentation is not available yet.
          </p>
        )}
      </div>
    </div>
  );
}
