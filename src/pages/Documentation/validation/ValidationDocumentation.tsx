import { useParams } from "react-router-dom";

import { getDocumentationById } from "@/config/documentationRegistry";
import { getDocumentationContent } from "@/shared/lib/documentation/documentationLoader";

import MarkdownRenderer from "@/shared/components/MarkdownRenderer";

import "./ValidationDocumentation.css";

export default function ValidationDocumentation() {
  const { pageId } = useParams();

  const documentationId = pageId
    ? `validation-${pageId}`
    : "validation-overview";

  const documentationItem =
    getDocumentationById(documentationId);

  if (
    !documentationItem ||
    documentationItem.section !== "validation"
  ) {
    return (
      <div className="ff-docs-page">
        <h1>Validation Documentation Not Found</h1>

        <p>
          No validation documentation was found for{" "}
          <code>{pageId ?? "overview"}</code>.
        </p>
      </div>
    );
  }

  const documentation = documentationItem.contentPath
    ? getDocumentationContent(
        documentationItem.contentPath
      )
    : undefined;

  if (!documentation) {
    return (
      <div className="ff-docs-page">
        <div className="ff-docs-page__header">
          <div>
            <h1>{documentationItem.title}</h1>

            {documentationItem.description && (
              <p>
                {documentationItem.description}
              </p>
            )}
          </div>
        </div>

        <div className="ff-docs-page__empty">
          Documentation content is not available yet.
        </div>
      </div>
    );
  }

  return (
    <div className="ff-docs-page">
      <MarkdownRenderer content={documentation} />
    </div>
  );
}