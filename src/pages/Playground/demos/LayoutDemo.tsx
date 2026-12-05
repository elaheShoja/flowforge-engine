import { useState } from "react";

import {
  Button,
  Checkbox,
  Collapse,
  CollapseGroup,
  Input,
  Layout,
  Select,
  Textarea,
  type GridSpan,
  type LayoutGap,
} from "@/engine/components";

import "../Playground.css";

interface LayoutDemoProps {
  focusId?: string;
  innerFocusId?: string;
}

export default function LayoutDemo({
  focusId,
  innerFocusId,
}: LayoutDemoProps) {
  /* ==================================================
     Section IDs
  ================================================== */

  const sectionIds = [
    "layout-interactive",
    "layout-basic-usage",
    "layout-bordered",
    "layout-columns",
    "layout-responsive-columns",
    "layout-spans",
    "layout-gap",
    "layout-nested",
    "layout-form-composition",
  ];

  const [sectionActiveIds, setSectionActiveIds] = useState<string[]>([
    focusId && sectionIds.includes(focusId)
      ? focusId
      : "layout-interactive",
  ]);

  /* ==================================================
     Inner Focus IDs (Spans & Bordered)
  ================================================== */

  const spanSectionIds = [
    "layout-spans-columns",
    "layout-spans-rows",
  ];

  const [spanActiveIds, setSpanActiveIds] = useState<string[]>([
    innerFocusId && spanSectionIds.includes(innerFocusId)
      ? innerFocusId
      : "layout-spans-columns",
  ]);

  const borderedSectionIds = [
    "layout-bordered-root",
    "layout-bordered-items",
  ];

  const [borderedActiveIds, setBorderedActiveIds] = useState<string[]>([
    innerFocusId && borderedSectionIds.includes(innerFocusId)
      ? innerFocusId
      : "layout-bordered-root",
  ]);

  /* ==================================================
     Interactive Playground State
  ================================================== */

  const [columns, setColumns] = useState<GridSpan>(3);
  const [gap, setGap] = useState<LayoutGap>("md");
  const [item1ColSpan, setItem1ColSpan] = useState<GridSpan>(1);
  const [item1RowSpan, setItem1RowSpan] = useState<GridSpan>(1);
  const [showItem3, setShowItem3] = useState(true);
  const [borderedLayout, setBorderedLayout] = useState(false);
  const [borderedItems, setBorderedItems] = useState(false);

  return (
    <div className="playground-stack">
      <CollapseGroup
        activeIds={sectionActiveIds}
        multiple
        onChange={setSectionActiveIds}
        focusId={
          focusId && sectionIds.includes(focusId)
            ? focusId
            : undefined
        }
      >
        {/* ==================================================
            Interactive Playground
        ================================================== */}

        <Collapse
          id="layout-interactive"
          title="Interactive Playground"
        >
          <div className="playground-section">
            <div className="playground-controls">
              {/* Columns */}

              <div className="playground-control">
                <Select
                  value={String(columns)}
                  label="Columns"
                  onChange={(val) => {
                    setColumns(Number(val) as GridSpan);
                  }}
                  options={[
                    { value: "1", label: "1 Column" },
                    { value: "2", label: "2 Columns" },
                    { value: "3", label: "3 Columns" },
                    { value: "4", label: "4 Columns" },
                    { value: "6", label: "6 Columns" },
                    { value: "12", label: "12 Columns" },
                  ]}
                />
              </div>

              {/* Gap */}

              <div className="playground-control">
                <Select
                  value={String(gap)}
                  label="Gap"
                  onChange={(val) => {
                    setGap(val as LayoutGap);
                  }}
                  options={[
                    { value: "xs", label: "xs (Extra Small)" },
                    { value: "sm", label: "sm (Small)" },
                    { value: "md", label: "md (Medium)" },
                    { value: "lg", label: "lg (Large)" },
                    { value: "xl", label: "xl (Extra Large)" },
                  ]}
                />
              </div>

              {/* Item 1 Col Span */}

              <div className="playground-control">
                <Select
                  value={String(item1ColSpan)}
                  label="Item 1 Col Span"
                  onChange={(val) => {
                    setItem1ColSpan(Number(val) as GridSpan);
                  }}
                  options={[
                    { value: "1", label: "Span 1" },
                    { value: "2", label: "Span 2" },
                    { value: "3", label: "Span 3" },
                    { value: "4", label: "Span 4" },
                    { value: "6", label: "Span 6" },
                    { value: "12", label: "Span 12" },
                  ]}
                />
              </div>

              {/* Item 1 Row Span */}

              <div className="playground-control">
                <Select
                  value={String(item1RowSpan)}
                  label="Item 1 Row Span"
                  onChange={(val) => {
                    setItem1RowSpan(Number(val) as GridSpan);
                  }}
                  options={[
                    { value: "1", label: "Span 1" },
                    { value: "2", label: "Span 2" },
                    { value: "3", label: "Span 3" },
                  ]}
                />
              </div>

              {/* Show Item 3 */}

              <Checkbox
                label="Show Item 3 (Conditional)"
                checked={showItem3}
                onChange={setShowItem3}
                alignWithField
              />

              {/* Bordered Layout */}

              <Checkbox
                label="Bordered Layout"
                checked={borderedLayout}
                onChange={setBorderedLayout}
                alignWithField
              />

              {/* Bordered Items */}

              <Checkbox
                label="Bordered Items"
                checked={borderedItems}
                onChange={setBorderedItems}
              />
            </div>

            <div className="playground-preview">
              <Layout columns={columns} gap={gap} bordered={borderedLayout}>
                <Layout.Item
                  colSpan={item1ColSpan}
                  rowSpan={item1RowSpan}
                  bordered={borderedItems}
                >
                  <Input
                    label="Item 1 (Configurable Span)"
                    placeholder="First item..."
                  />
                </Layout.Item>

                <Layout.Item bordered={borderedItems}>
                  <Input label="Item 2" placeholder="Second item..." />
                </Layout.Item>

                {showItem3 && (
                  <Layout.Item bordered={borderedItems}>
                    <Select
                      label="Item 3"
                      options={[
                        { value: "sales", label: "Sales" },
                        { value: "engineering", label: "Engineering" },
                      ]}
                    />
                  </Layout.Item>
                )}

                <Layout.Item bordered={borderedItems}>
                  <Textarea
                    label="Item 4"
                    placeholder="Additional notes..."
                    rows={2}
                  />
                </Layout.Item>
              </Layout>
            </div>

            <p className="playground-value">
              Current Configuration:{" "}
              <strong>
                {columns} Columns | Gap: {gap} | Item 1 Span: {item1ColSpan}x
                {item1RowSpan} | Bordered: {borderedLayout ? "Layout" : "Off"}
                {borderedItems ? " + Items" : ""}
              </strong>
            </p>
          </div>
        </Collapse>

        {/* ==================================================
            Basic Usage
        ================================================== */}

        <Collapse
          id="layout-basic-usage"
          title="Basic Usage"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Basic Usage</h2>
              <p>
                A standard equal-width multi-column grid layout for organizing FlowForge form components.
              </p>
            </div>

            <Layout columns={2} gap="md">
              <Input label="First Name" placeholder="John" />
              <Input label="Last Name" placeholder="Doe" />
            </Layout>
          </div>
        </Collapse>

        {/* ==================================================
            Bordered Containers
        ================================================== */}

        <Collapse
          id="layout-bordered"
          title="Bordered Containers"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Bordered Containers</h2>
              <p>
                Apply FlowForge token-driven borders, rounded corners, and inner padding to either the root Layout container or individual Layout.Item cells.
              </p>
            </div>

            <CollapseGroup
              activeIds={borderedActiveIds}
              multiple
              onChange={setBorderedActiveIds}
              focusId={
                innerFocusId && borderedSectionIds.includes(innerFocusId)
                  ? innerFocusId
                  : undefined
              }
            >
              {/* Bordered Root Layout */}
              <Collapse
                id="layout-bordered-root"
                title="Bordered Layout Container"
              >
                <div className="playground-section">
                  <Layout columns={2} gap="md" bordered>
                    <Input label="Workspace Name" placeholder="FlowForge Core" />
                    <Input label="Environment" placeholder="Production" />
                    <Layout.Item colSpan={2}>
                      <Textarea
                        label="Container Description"
                        placeholder="All fields share a single bordered grid card."
                        rows={2}
                      />
                    </Layout.Item>
                  </Layout>
                </div>
              </Collapse>

              {/* Bordered Layout Items */}
              <Collapse
                id="layout-bordered-items"
                title="Bordered Layout Items"
              >
                <div className="playground-section">
                  <Layout columns={{ base: 1, md: 2 }} gap="lg">
                    <Layout.Item bordered>
                      <div className="playground-stack">
                        <Input label="Primary Contact Name" placeholder="Jane Doe" />
                        <Input label="Primary Contact Email" placeholder="jane@company.com" />
                      </div>
                    </Layout.Item>

                    <Layout.Item bordered>
                      <div className="playground-stack">
                        <Input label="Billing Contact Name" placeholder="John Smith" />
                        <Input label="Billing Contact Email" placeholder="billing@company.com" />
                      </div>
                    </Layout.Item>
                  </Layout>
                </div>
              </Collapse>
            </CollapseGroup>
          </div>
        </Collapse>

        {/* ==================================================
            Columns
        ================================================== */}

        <Collapse
          id="layout-columns"
          title="Columns"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Columns</h2>
              <p>
                FlowForge Layout supports uniform division across 1 to 12 columns.
              </p>
            </div>

            <div className="playground-stack">
              <Layout columns={3} gap="sm">
                <Input label="City" placeholder="Berlin" />
                <Input label="State" placeholder="Berlin" />
                <Input label="Postal Code" placeholder="10115" />
              </Layout>

              <Layout columns={4} gap="sm">
                <Input label="Q1 Target" placeholder="€10,000" />
                <Input label="Q2 Target" placeholder="€15,000" />
                <Input label="Q3 Target" placeholder="€20,000" />
                <Input label="Q4 Target" placeholder="€25,000" />
              </Layout>
            </div>
          </div>
        </Collapse>

        {/* ==================================================
            Responsive Columns
        ================================================== */}

        <Collapse
          id="layout-responsive-columns"
          title="Responsive Columns"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Responsive Columns</h2>
              <p>
                Configure column counts dynamically across mobile (base), tablet (sm), laptop (md), and desktop (lg) breakpoints using object maps.
              </p>
            </div>

            <Layout columns={{ base: 1, sm: 2, md: 3, lg: 4 }} gap="md">
              <Input label="Responsive Field 1" />
              <Input label="Responsive Field 2" />
              <Input label="Responsive Field 3" />
              <Input label="Responsive Field 4" />
            </Layout>
          </div>
        </Collapse>

        {/* ==================================================
            Spans (Column and Row)
        ================================================== */}

        <Collapse
          id="layout-spans"
          title="Spans"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Spans</h2>
              <p>
                Control horizontal column tracks and vertical row tracks occupied by individual items.
              </p>
            </div>

            <CollapseGroup
              activeIds={spanActiveIds}
              multiple
              onChange={setSpanActiveIds}
              focusId={
                innerFocusId && spanSectionIds.includes(innerFocusId)
                  ? innerFocusId
                  : undefined
              }
            >
              {/* Column Span */}

              <Collapse
                id="layout-spans-columns"
                title="Column Span"
              >
                <div className="playground-section">
                  <Layout columns={12} gap="md">
                    <Layout.Item colSpan={8}>
                      <Input label="Primary Street Address (Span 8/12)" />
                    </Layout.Item>
                    <Layout.Item colSpan={4}>
                      <Input label="Apartment/Suite (Span 4/12)" />
                    </Layout.Item>
                    <Layout.Item colSpan={12}>
                      <Textarea label="Delivery Instructions (Span 12/12)" rows={2} />
                    </Layout.Item>
                  </Layout>
                </div>
              </Collapse>

              {/* Row Span */}

              <Collapse
                id="layout-spans-rows"
                title="Row Span"
              >
                <div className="playground-section">
                  <Layout columns={3} gap="md">
                    <Layout.Item rowSpan={2}>
                      <Textarea label="Notes & Background (Row Span 2)" rows={6} />
                    </Layout.Item>
                    <Input label="Contact Name" />
                    <Input label="Phone Number" />
                    <Input label="Department" />
                    <Input label="Job Title" />
                  </Layout>
                </div>
              </Collapse>
            </CollapseGroup>
          </div>
        </Collapse>

        {/* ==================================================
            Gap Spacing
        ================================================== */}

        <Collapse
          id="layout-gap"
          title="Gap"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Gap</h2>
              <p>
                Control grid gutters using design system spacing tokens or explicit pixel values.
              </p>
            </div>

            <div className="playground-stack">
              <Layout columns={3} gap="xs">
                <Input placeholder="Extra small gap (xs)" />
                <Input placeholder="Extra small gap (xs)" />
                <Input placeholder="Extra small gap (xs)" />
              </Layout>

              <Layout columns={3} gap="lg">
                <Input placeholder="Large gap (lg)" />
                <Input placeholder="Large gap (lg)" />
                <Input placeholder="Large gap (lg)" />
              </Layout>
            </div>
          </div>
        </Collapse>

        {/* ==================================================
            Nested Layout
        ================================================== */}

        <Collapse
          id="layout-nested"
          title="Nested Layout"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Nested Layout</h2>
              <p>
                Embed sub-layouts seamlessly without style conflicts or parameter leakage.
              </p>
            </div>

            <Layout columns={2} gap="lg">
              <Input label="Top Level Left Field" />

              <Layout columns={2} gap="sm">
                <Input label="Nested Left" />
                <Input label="Nested Right" />
              </Layout>
            </Layout>
          </div>
        </Collapse>

        {/* ==================================================
            Form Composition
        ================================================== */}

        <Collapse
          id="layout-form-composition"
          title="Form Composition"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Form Composition</h2>
              <p>
                A realistic enterprise ERP form layout combining bordered containers, responsive columns, spans, and preset action buttons.
              </p>
            </div>

            <Layout columns={{ base: 1, md: 6, lg: 12 }} gap="md" bordered>
              <Layout.Item colSpan={{ base: 1, md: 3, lg: 6 }}>
                <Input label="Organization Legal Name" required />
              </Layout.Item>

              <Layout.Item colSpan={{ base: 1, md: 3, lg: 6 }}>
                <Input label="Tax Registration ID" required />
              </Layout.Item>

              <Layout.Item colSpan={{ base: 1, md: 6, lg: 8 }}>
                <Input label="Billing Address Line 1" />
              </Layout.Item>

              <Layout.Item colSpan={{ base: 1, md: 3, lg: 4 }}>
                <Select
                  label="Country"
                  options={[
                    { value: "de", label: "Germany" },
                    { value: "us", label: "United States" },
                  ]}
                />
              </Layout.Item>

              <Layout.Item colSpan={{ base: 1, md: 6, lg: 12 }}>
                <Textarea label="Order Summary & Scope" rows={3} />
              </Layout.Item>

              <Layout.Item colSpan={{ base: 1, md: 6, lg: 12 }}>
                <div className="playground-actions">
                  <Button preset="cancel" />
                  <Button preset="save" />
                </div>
              </Layout.Item>
            </Layout>
          </div>
        </Collapse>
      </CollapseGroup>
    </div>
  );
}