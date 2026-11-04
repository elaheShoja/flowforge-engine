/* @vitest-environment jsdom */

import { createRef } from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Layout } from "../index";

/* =========================================================
   Test Fixtures
========================================================= */

function Input(props: { "data-testid"?: string }) {
  return <input aria-label="Input" {...props} />;
}

function Select() {
  return (
    <select aria-label="Select">
      <option value="one">One</option>
    </select>
  );
}

function Textarea() {
  return <textarea aria-label="Textarea" />;
}

afterEach(() => {
  cleanup();
});

/* =========================================================
   Layout Root
========================================================= */

describe("Layout", () => {
  it("renders its children", () => {
    render(
      <Layout>
        <Input />
      </Layout>
    );

    expect(screen.getByLabelText("Input")).toBeInTheDocument();
  });

  it("renders the root layout class", () => {
    const { container } = render(
      <Layout>
        <Input />
      </Layout>
    );

    expect(container.firstChild).toHaveClass("ff-layout");
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const)(
    "supports %i columns",
    (columns) => {
      const { container } = render(
        <Layout columns={columns}>
          <Input />
        </Layout>
      );

      expect(container.firstChild).toHaveClass(`ff-layout--cols-${columns}`);
    }
  );

  it("supports responsive columns using an object map", () => {
    const { container } = render(
      <Layout columns={{ base: 1, sm: 2, md: 4, lg: 12 }}>
        <Input />
      </Layout>
    );

    const layout = container.firstChild;

    expect(layout).toHaveClass("ff-layout--cols-1");
    expect(layout).toHaveClass("ff-layout--cols-sm-2");
    expect(layout).toHaveClass("ff-layout--cols-md-4");
    expect(layout).toHaveClass("ff-layout--cols-lg-12");
  });

  it("supports sparse responsive column maps", () => {
    const { container } = render(
      <Layout columns={{ base: 1, lg: 6 }}>
        <Input />
      </Layout>
    );

    const layout = container.firstChild;

    expect(layout).toHaveClass("ff-layout--cols-1");
    expect(layout).not.toHaveClass("ff-layout--cols-sm-1");
    expect(layout).not.toHaveClass("ff-layout--cols-md-1");
    expect(layout).toHaveClass("ff-layout--cols-lg-6");
  });

  it("safely handles non-finite values such as NaN and Infinity in columns", () => {
    const { container } = render(
      // @ts-expect-error test non-finite runtime resilience
      <Layout columns={NaN}>
        <Input />
      </Layout>
    );

    expect(container.firstChild).toHaveClass("ff-layout--cols-1");

    const { container: infContainer } = render(
      // @ts-expect-error test infinite runtime resilience
      <Layout columns={Infinity}>
        <Input />
      </Layout>
    );

    expect(infContainer.firstChild).toHaveClass("ff-layout--cols-1");
  });

  it("uses the default gap", () => {
    const { container } = render(
      <Layout>
        <Input />
      </Layout>
    );

    expect(container.firstChild).toHaveStyle({
      "--ff-layout-gap": "var(--space-md)",
    });
  });

  it.each(["xs", "sm", "md", "lg", "xl"] as const)(
    "supports %s gap token",
    (gap) => {
      const { container } = render(
        <Layout gap={gap}>
          <Input />
        </Layout>
      );

      expect(container.firstChild).toHaveStyle({
        "--ff-layout-gap": `var(--space-${gap})`,
      });
    }
  );

  it("supports numeric gap values", () => {
    const { container } = render(
      <Layout gap={24}>
        <Input />
      </Layout>
    );

    expect(container.firstChild).toHaveStyle({
      "--ff-layout-gap": "24px",
    });
  });

  it("supports custom className", () => {
    const { container } = render(
      <Layout className="custom-layout">
        <Input />
      </Layout>
    );

    expect(container.firstChild).toHaveClass("custom-layout");
  });

  it("forwards standard HTML attributes and merges styles", () => {
    const { container } = render(
      <Layout
        id="main-layout"
        role="region"
        aria-label="Form Section"
        data-testid="layout-root"
        style={{ opacity: 0.8 }}
      >
        <Input />
      </Layout>
    );

    const element = container.firstChild as HTMLElement;

    expect(element).toHaveAttribute("id", "main-layout");
    expect(element).toHaveAttribute("role", "region");
    expect(element).toHaveAttribute("aria-label", "Form Section");
    expect(element).toHaveAttribute("data-testid", "layout-root");
    expect(element.style.opacity).toBe("0.8");
    expect(element.style.getPropertyValue("--ff-layout-gap")).toBe(
      "var(--space-md)"
    );
  });

  it("forwards its ref", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <Layout ref={ref}>
        <Input />
      </Layout>
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveClass("ff-layout");
  });
});

/* =========================================================
   Layout.Item
========================================================= */

describe("Layout.Item", () => {
  it("renders its child container", () => {
    render(
      <Layout>
        <Layout.Item>
          <Input />
        </Layout.Item>
      </Layout>
    );

    expect(screen.getByLabelText("Input")).toBeInTheDocument();
  });

  it("renders multiple children, fragments, and text content without throwing", () => {
    expect(() => {
      render(
        <Layout>
          <Layout.Item>
            Label Text
            <Input />
            <>
              <Select />
              <Textarea />
            </>
          </Layout.Item>
        </Layout>
      );
    }).not.toThrow();

    expect(screen.getByLabelText("Input")).toBeInTheDocument();
    expect(screen.getByLabelText("Select")).toBeInTheDocument();
    expect(screen.getByLabelText("Textarea")).toBeInTheDocument();
    expect(screen.getByText("Label Text")).toBeInTheDocument();
  });

  it("supports conditional rendering seamlessly", () => {
    const isVisible = false;

    expect(() => {
      render(
        <Layout>
          <Layout.Item>
            {isVisible && <Input />}
            <span>Always Present</span>
          </Layout.Item>
        </Layout>
      );
    }).not.toThrow();

    expect(screen.queryByLabelText("Input")).not.toBeInTheDocument();
    expect(screen.getByText("Always Present")).toBeInTheDocument();
  });

  it("renders the item base class", () => {
    const { container } = render(
      <Layout>
        <Layout.Item>
          <Input />
        </Layout.Item>
      </Layout>
    );

    const item = container.querySelector(".ff-layout__item");
    expect(item).toBeInTheDocument();
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const)(
    "supports colSpan %i",
    (colSpan) => {
      const { container } = render(
        <Layout>
          <Layout.Item colSpan={colSpan}>
            <Input />
          </Layout.Item>
        </Layout>
      );

      const item = container.querySelector(".ff-layout__item");
      expect(item).toHaveClass(`ff-layout__item--col-span-${colSpan}`);
    }
  );

  it("supports responsive colSpan with object map", () => {
    const { container } = render(
      <Layout>
        <Layout.Item colSpan={{ base: 12, sm: 6, md: 4, lg: 3 }}>
          <Input />
        </Layout.Item>
      </Layout>
    );

    const item = container.querySelector(".ff-layout__item");

    expect(item).toHaveClass("ff-layout__item--col-span-12");
    expect(item).toHaveClass("ff-layout__item--col-span-sm-6");
    expect(item).toHaveClass("ff-layout__item--col-span-md-4");
    expect(item).toHaveClass("ff-layout__item--col-span-lg-3");
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const)(
    "supports rowSpan %i",
    (rowSpan) => {
      const { container } = render(
        <Layout>
          <Layout.Item rowSpan={rowSpan}>
            <Input />
          </Layout.Item>
        </Layout>
      );

      const item = container.querySelector(".ff-layout__item");
      expect(item).toHaveClass(`ff-layout__item--row-span-${rowSpan}`);
    }
  );

  it("supports responsive rowSpan with object map", () => {
    const { container } = render(
      <Layout>
        <Layout.Item rowSpan={{ base: 1, md: 2, lg: 3 }}>
          <Input />
        </Layout.Item>
      </Layout>
    );

    const item = container.querySelector(".ff-layout__item");

    expect(item).toHaveClass("ff-layout__item--row-span-1");
    expect(item).toHaveClass("ff-layout__item--row-span-md-2");
    expect(item).toHaveClass("ff-layout__item--row-span-lg-3");
  });

  it("safely handles non-finite values in colSpan and rowSpan", () => {
    const { container } = render(
      <Layout>
        {/* @ts-expect-error test non-finite colSpan resilience */}
        <Layout.Item colSpan={NaN} rowSpan={Infinity}>
          <Input />
        </Layout.Item>
      </Layout>
    );

    const item = container.querySelector(".ff-layout__item");
    expect(item).toHaveClass("ff-layout__item--col-span-1");
    expect(item).toHaveClass("ff-layout__item--row-span-1");
  });

  it("forwards standard HTML div attributes", () => {
    const { container } = render(
      <Layout>
        <Layout.Item
          id="item-1"
          data-testid="layout-item-test"
          aria-hidden="true"
        >
          <Input />
        </Layout.Item>
      </Layout>
    );

    const item = container.querySelector(".ff-layout__item");

    expect(item).toHaveAttribute("id", "item-1");
    expect(item).toHaveAttribute("data-testid", "layout-item-test");
    expect(item).toHaveAttribute("aria-hidden", "true");
  });

  it("forwards its ref", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <Layout>
        <Layout.Item ref={ref}>
          <Input />
        </Layout.Item>
      </Layout>
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveClass("ff-layout__item");
  });
});

/* =========================================================
   Nested Layout Composition
========================================================= */

describe("Nested Layout", () => {
  it("renders a nested Layout as a direct child", () => {
    render(
      <Layout columns={2}>
        <Input />
        <Layout columns={2}>
          <Select />
          <Textarea />
        </Layout>
      </Layout>
    );

    expect(screen.getByLabelText("Input")).toBeInTheDocument();
    expect(screen.getByLabelText("Select")).toBeInTheDocument();
    expect(screen.getByLabelText("Textarea")).toBeInTheDocument();
  });

  it("keeps nested Layout configuration independent", () => {
    const { container } = render(
      <Layout columns={4} gap="sm">
        <Input />
        <Layout columns={2} gap="lg">
          <Select />
        </Layout>
      </Layout>
    );

    const layouts = container.querySelectorAll(".ff-layout");
    expect(layouts).toHaveLength(2);

    const [parent, nested] = Array.from(layouts);

    expect(parent).toHaveClass("ff-layout--cols-4");
    expect(parent).toHaveStyle({ "--ff-layout-gap": "var(--space-sm)" });

    expect(nested).toHaveClass("ff-layout--cols-2");
    expect(nested).toHaveStyle({ "--ff-layout-gap": "var(--space-lg)" });
  });

  it("supports full composition with compatible parent-child responsive spans", () => {
    const { container } = render(
      <Layout columns={{ base: 1, md: 6, lg: 12 }} gap="md">
        {/*
          Breakpoint compatibility:
          base: parent 1  => child colSpan 1
          md:   parent 6  => child colSpan 3 (half width)
          lg:   parent 12 => child colSpan 4 (one-third width)
        */}
        <Layout.Item colSpan={{ base: 1, md: 3, lg: 4 }}>
          <Input data-testid="input-1" />
        </Layout.Item>

        {/*
          Breakpoint compatibility:
          base: parent 1  => child colSpan 1
          md:   parent 6  => child colSpan 3 (half width)
          lg:   parent 12 => child colSpan 8 (two-thirds width)
        */}
        <Layout.Item colSpan={{ base: 1, md: 3, lg: 8 }}>
          <Select />
        </Layout.Item>

        {/*
          Full width row spanning item:
          base: colSpan 1
          md:   colSpan 6
          lg:   colSpan 12
        */}
        <Layout.Item
          colSpan={{ base: 1, md: 6, lg: 12 }}
          rowSpan={{ base: 1, lg: 2 }}
        >
          <Textarea />
        </Layout.Item>
      </Layout>
    );

    const items = container.querySelectorAll(".ff-layout__item");
    expect(items).toHaveLength(3);

    expect(items[0]).toHaveClass("ff-layout__item--col-span-1");
    expect(items[0]).toHaveClass("ff-layout__item--col-span-md-3");
    expect(items[0]).toHaveClass("ff-layout__item--col-span-lg-4");

    expect(items[1]).toHaveClass("ff-layout__item--col-span-1");
    expect(items[1]).toHaveClass("ff-layout__item--col-span-md-3");
    expect(items[1]).toHaveClass("ff-layout__item--col-span-lg-8");

    expect(items[2]).toHaveClass("ff-layout__item--col-span-1");
    expect(items[2]).toHaveClass("ff-layout__item--col-span-md-6");
    expect(items[2]).toHaveClass("ff-layout__item--col-span-lg-12");
    expect(items[2]).toHaveClass("ff-layout__item--row-span-1");
    expect(items[2]).toHaveClass("ff-layout__item--row-span-lg-2");
  });
});