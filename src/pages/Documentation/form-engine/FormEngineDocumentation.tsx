import { Link, useParams } from "react-router-dom";
import { getDocumentationById } from "@/config/documentationRegistry";
import { getDocumentationContent } from "@/shared/lib/documentation/documentationLoader";
import MarkdownRenderer from "@/shared/components/MarkdownRenderer";
import "./FormEngineDocumentation.css";

export default function FormEngineDocumentation() {
  const { pageId } = useParams();

  const documentationId = pageId
    ? `form-engine-${pageId}`
    : "form-engine-overview";

  const documentationItem = getDocumentationById(documentationId);

  if (!documentationItem || documentationItem.section !== "form-engine") {
    return (
      <div className="ff-form-engine-docs-page">
        <h1>Form Engine Documentation Not Found</h1>
        <p>
          No form engine documentation was found for{" "}
          <code>{pageId ?? "overview"}</code>.
        </p>
      </div>
    );
  }

  const documentation = documentationItem.contentPath
    ? getDocumentationContent(documentationItem.contentPath)
    : undefined;

  if (!documentation) {
    return (
      <div className="ff-form-engine-docs-page">
        <div className="ff-form-engine-docs-page__header">
          <div>
            <h1>{documentationItem.title}</h1>
            {documentationItem.description && (
              <p>{documentationItem.description}</p>
            )}
          </div>
        </div>

        <div className="ff-form-engine-docs-page__empty">
          Documentation content is not available yet.
        </div>
      </div>
    );
  }

  return (
    <div className="ff-form-engine-docs-page">
      {documentationItem.playgroundPath && (
        <div className="ff-form-engine-docs-page__toolbar">
          <Link
            to={documentationItem.playgroundPath}
            className="ff-form-engine-docs-page__playground-link"
          >
            Open Playground
          </Link>
        </div>
      )}

      <div className="ff-form-engine-docs-page__content">
        <MarkdownRenderer content={documentation} />
      </div>
    </div>
  );
}