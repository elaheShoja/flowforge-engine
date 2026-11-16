import { createContext, useContext, useMemo, type ReactNode } from "react";

export interface SectionContextValue {
  /**
   * Cumulative logical visibility inherited from all ancestor containers.
   * If any ancestor is logically hidden, parentVisible is false.
   */
  parentVisible: boolean;

  /**
   * Inherited clearOnHide setting from the nearest ancestor specifying it.
   */
  inheritedClearOnHide?: boolean;
}

const SectionContext = createContext<SectionContextValue>({
  parentVisible: true,
  inheritedClearOnHide: undefined,
});

export interface SectionProviderProps {
  /**
   * Logical visibility of this specific container section.
   * @default true
   */
  visible?: boolean;

  /**
   * Optional container-level clearOnHide setting.
   * If undefined, cascades the ancestor setting.
   */
  clearOnHide?: boolean;

  children: ReactNode;
}

export function SectionProvider({
  visible = true,
  clearOnHide,
  children,
}: SectionProviderProps) {
  const parent = useContext(SectionContext);

  const contextValue = useMemo<SectionContextValue>(() => ({
    // If any ancestor is hidden, all descendants are logically hidden
    parentVisible: parent.parentVisible && visible,
    // The nearest container-level clearOnHide takes precedence, else cascades ancestor
    inheritedClearOnHide:
      clearOnHide !== undefined ? clearOnHide : parent.inheritedClearOnHide,
  }), [parent.parentVisible, parent.inheritedClearOnHide, visible, clearOnHide]);

  return (
    <SectionContext.Provider value={contextValue}>
      {children}
    </SectionContext.Provider>
  );
}

export function useSectionContext(): SectionContextValue {
  return useContext(SectionContext);
}