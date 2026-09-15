import { useEffect } from "react";

import {
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  documentationGroups,
} from "@/config/documentationRegistry";

import "./Documentation.css";

export default function DocumentationLayout() {
  const { pathname } = useLocation();

  const normalizePath = (path: string) =>
    path.replace(/\/+$/, "") || "/";

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });

    const activeLink = document.querySelector(
      ".ff-docs__nav-link--active"
    );

    activeLink?.scrollIntoView({
      block: "nearest",
    });
  }, [pathname]);

  const visibleGroups = documentationGroups
    .filter((group) => group.items.length > 0)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="ff-docs">
      <aside className="ff-docs__sidebar">
        <nav className="ff-docs__nav">
          {visibleGroups.map((group) => (
            <section
              key={group.id}
              className="ff-docs__nav-group"
            >
              <h2 className="ff-docs__nav-title">
                {group.title}
              </h2>

              <div className="ff-docs__nav-items">
                {group.items
                  .sort(
                    (a, b) =>
                      (a.order ?? 0) - (b.order ?? 0)
                  )
                  .map((item) => (
                    <NavLink
                      key={item.id}
                      to={item.path}
                      end
                      className={({ isActive }) => {
                        const normalizedPath =
                          normalizePath(pathname);

                        const normalizedItemPath =
                          normalizePath(item.path);

                        const active =
                          isActive ||
                          normalizedPath ===
                            normalizedItemPath;

                        return [
                          "ff-docs__nav-link",
                          active
                            ? "ff-docs__nav-link--active"
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ");
                      }}
                    >
                      {item.title}
                    </NavLink>
                  ))}
              </div>
            </section>
          ))}
        </nav>
      </aside>

      <main className="ff-docs__content">
        <Outlet />
      </main>
    </div>
  );
}