import { arrayMove } from "@dnd-kit/sortable";
import { create } from "zustand";
import { temporal } from "zundo";
import {
  CANVAS_DESKTOP_WIDTH,
  CANVAS_MOBILE_WIDTH,
  DEFAULT_PAGE_STYLE,
  DEFAULT_SECTION_STYLE,
  type EditorMode,
  type PageStyle,
  type Section,
  type SectionData,
  type SectionType,
  type SectionStyle,
  type SiteContent,
  type TemplateId,
} from "@/lib/schema";
import {
  autoLayoutMobile,
  createCanvasFromContent,
  createDefaultCanvasElement,
  createElementId,
} from "@/lib/canvas-factory";
import type {
  CanvasElement,
  CanvasElementData,
  CanvasElementType,
  CanvasViewport,
  ElementLayout,
} from "@/lib/schema";
import { sanitizeContent } from "@/lib/safety";
import { createDefaultSection, createSectionId } from "@/lib/section-factory";

export type SaveStatus = "idle" | "saving" | "saved" | "error";
export type RepeatableItemKey = "chambers" | "services";

export interface EditorInitialState {
  siteId: string;
  slug: string;
  previewToken: string;
  draft: SiteContent;
  lastSavedAt?: string | null;
}

export interface EditorState {
  siteId: string;
  slug: string;
  previewToken: string;
  templateId: TemplateId;
  editorMode: EditorMode;
  draft: SiteContent;
  /** Snapshot of the last persisted draft, used to derive `isDirty` (including after undo/redo). */
  savedDraft: SiteContent;
  selectedSectionId: string | null;
  selectedElementId: string | null;
  selectedElementIds: string[];
  snapToGrid: boolean;
  isDirty: boolean;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  saveError: string | null;

  hydrate: (initial: EditorInitialState) => void;
  setDraft: (draft: SiteContent) => void;
  setEditorMode: (mode: EditorMode) => void;
  updatePageStyle: (patch: Partial<PageStyle>) => void;
  fitCanvasHeight: (viewport: CanvasViewport) => void;
  resetMobileLayout: () => void;
  addCanvasElement: (
    type: CanvasElementType,
    placement?: { viewport: CanvasViewport; x?: number; y?: number },
  ) => string | null;
  updateCanvasElement: <T extends CanvasElementType>(
    elementId: string,
    patch: {
      name?: string;
      style?: Partial<CanvasElement["style"]>;
      content?: Partial<CanvasElementData<T>>;
    },
  ) => void;
  /** Dynamic/inline content patch (validated by SiteContentSchema before save/publish). */
  updateCanvasElementContent: (elementId: string, patch: Record<string, unknown>) => void;
  moveResizeElement: (
    elementId: string,
    viewport: CanvasViewport,
    patch: Partial<ElementLayout>,
  ) => void;
  bringForward: (elementId: string) => void;
  sendBackward: (elementId: string) => void;
  bringToFront: (elementId: string) => void;
  sendToBack: (elementId: string) => void;
  duplicateCanvasElement: (elementId: string) => string | null;
  deleteCanvasElement: (elementId: string) => void;
  selectElement: (elementId: string | null, additive?: boolean) => void;
  setSnapToGrid: (enabled: boolean) => void;
  alignCanvasElements: (
    elementIds: string[],
    viewport: CanvasViewport,
    alignment: "left" | "center" | "right" | "canvas-center",
  ) => void;
  distributeCanvasElements: (
    elementIds: string[],
    viewport: CanvasViewport,
    axis: "horizontal" | "vertical",
  ) => void;
  autoLayoutMobileFromDesktop: () => void;
  addSection: (type: SectionType, atIndex?: number) => string;
  removeSection: (sectionId: string) => void;
  duplicateSection: (sectionId: string) => string | null;
  updateSectionData: <T extends SectionType>(
    sectionId: string,
    patch: Partial<SectionData<T>>,
  ) => void;
  updateSectionStyle: (sectionId: string, patch: Partial<SectionStyle>) => void;
  reorderSections: (activeId: string, overId: string) => void;
  reorderSectionItems: (
    sectionId: string,
    itemKey: RepeatableItemKey,
    fromIndex: number,
    toIndex: number,
  ) => void;
  setTemplate: (templateId: TemplateId) => void;
  toggleSectionEnabled: (sectionId: string) => void;
  selectSection: (sectionId: string | null) => void;
  markSaved: (expectedDraft?: SiteContent, savedAt?: string) => void;
  discardUnsavedChanges: () => void;
  setSaveStatus: (status: SaveStatus, error?: string | null) => void;
  undo: () => void;
  redo: () => void;
}

/** Stable comparison so key ordering from Mongoose never causes a false dirty flag. */
export function stableSerialize(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.keys(value as Record<string, unknown>)
      .sort()
      .map(
        (key) =>
          `${JSON.stringify(key)}:${stableSerialize((value as Record<string, unknown>)[key])}`,
      );
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

function isSameContent(a: SiteContent, b: SiteContent): boolean {
  return stableSerialize(a) === stableSerialize(b);
}

const EMPTY_DRAFT: SiteContent = {
  mode: "sections",
  templateId: "classic-clinic",
  slug: "new-site",
  title: "Untitled Portfolio",
  seoTitle: "",
  seoDescription: "",
  sections: [],
  pageStyle: DEFAULT_PAGE_STYLE,
  elements: [],
};

export const useEditorStore = create<EditorState>()(
  temporal(
    (set, get) => {
      /** Every draft mutation updates isDirty and clears transient save status. */
      const commitDraft = (nextDraft: SiteContent, extra?: Partial<EditorState>): Partial<EditorState> => {
        const state = get();
        const clean = sanitizeContent(nextDraft);
        return {
          draft: clean,
          templateId: clean.templateId,
          editorMode: clean.mode,
          slug: clean.slug,
          isDirty: !isSameContent(clean, state.savedDraft),
          saveStatus: state.saveStatus === "error" ? "idle" : state.saveStatus,
          ...extra,
        };
      };

      return {
        siteId: "",
        slug: EMPTY_DRAFT.slug,
        previewToken: "",
        templateId: EMPTY_DRAFT.templateId,
        editorMode: EMPTY_DRAFT.mode,
        draft: EMPTY_DRAFT,
        savedDraft: EMPTY_DRAFT,
        selectedSectionId: null,
        selectedElementId: null,
        selectedElementIds: [],
        snapToGrid: true,
        isDirty: false,
        saveStatus: "idle",
        lastSavedAt: null,
        saveError: null,

        hydrate: (initial) => {
          useEditorStore.temporal.getState().clear();
          const clean = sanitizeContent(initial.draft);
          set({
            siteId: initial.siteId,
            slug: initial.slug,
            previewToken: initial.previewToken,
            templateId: clean.templateId,
            editorMode: clean.mode,
            draft: clean,
            savedDraft: clean,
            selectedSectionId: clean.sections[0]?.id ?? null,
            selectedElementId: clean.elements[0]?.id ?? null,
            selectedElementIds: clean.elements[0] ? [clean.elements[0].id] : [],
            snapToGrid: true,
            isDirty: false,
            saveStatus: "idle",
            lastSavedAt: initial.lastSavedAt ?? null,
            saveError: null,
          });
          useEditorStore.temporal.getState().clear();
        },

        setDraft: (draft) => set(commitDraft(draft)),

        setEditorMode: (mode) => {
          const state = get();
          if (mode === state.draft.mode) return;
          if (mode === "sections") {
            set(commitDraft({ ...state.draft, mode }, { selectedElementId: null, selectedElementIds: [] }));
            return;
          }
          // Upgrade to free-form canvas, seeding from existing sections the first time.
          const seeded =
            state.draft.elements.length > 0
              ? state.draft.elements
              : createCanvasFromContent(state.draft).elements;
          const pageStyle =
            state.draft.elements.length > 0
              ? state.draft.pageStyle
              : createCanvasFromContent(state.draft).pageStyle;
          set(
            commitDraft(
              { ...state.draft, mode, elements: seeded, pageStyle },
              {
                selectedElementId: seeded[0]?.id ?? null,
                selectedElementIds: seeded[0] ? [seeded[0].id] : [],
              },
            ),
          );
        },

        updatePageStyle: (patch) =>
          set(commitDraft({ ...get().draft, pageStyle: { ...get().draft.pageStyle, ...patch } })),

        fitCanvasHeight: (viewport) => {
          const state = get();
          const bottom = state.draft.elements.reduce((max, element) => {
            const layout = element.layout[viewport];
            return layout.hidden ? max : Math.max(max, layout.y + layout.height);
          }, 0);
          const height = Math.max(viewport === "mobile" ? 900 : 600, bottom + 48);
          set(commitDraft({
            ...state.draft,
            pageStyle: {
              ...state.draft.pageStyle,
              [viewport === "mobile" ? "mobileHeight" : "desktopHeight"]: Math.min(6200, height),
            },
          }));
        },

        resetMobileLayout: () => {
          const state = get();
          const elements = autoLayoutMobile(state.draft.elements);
          const bottom = elements.reduce(
            (max, element) => element.layout.mobile.hidden
              ? max
              : Math.max(max, element.layout.mobile.y + element.layout.mobile.height),
            0,
          );
          set(commitDraft({
            ...state.draft,
            elements,
            pageStyle: {
              ...state.draft.pageStyle,
              mobileHeight: Math.max(900, Math.min(6200, bottom + 48)),
            },
          }));
        },

        addCanvasElement: (type, placement) => {
          const state = get();
          if (state.draft.elements.length >= 60) return null;
          const element = createDefaultCanvasElement(type, state.draft.elements);
          const viewport = placement?.viewport ?? "desktop";
          const targetLayout = element.layout[viewport];
          if (placement?.x !== undefined && placement.y !== undefined) {
            targetLayout.x = Math.max(0, Math.min(2000, Math.round(placement.x)));
            targetLayout.y = Math.max(0, Math.min(4000, Math.round(placement.y)));
          } else {
            const designWidth = viewport === "mobile" ? 375 : 1200;
            const stageHeight = viewport === "desktop"
              ? state.draft.pageStyle.desktopHeight
              : Math.max(
                  state.draft.pageStyle.mobileHeight,
                  ...state.draft.elements.map((item) =>
                    item.layout.mobile.hidden
                      ? 0
                      : item.layout.mobile.y + item.layout.mobile.height + 48,
                  ),
                );
            targetLayout.x = Math.max(0, Math.round((designWidth - targetLayout.width) / 2));
            targetLayout.y = Math.max(0, Math.round((stageHeight - targetLayout.height) / 2));
          }
          set(
            commitDraft(
              { ...state.draft, elements: [...state.draft.elements, element] },
              { selectedElementId: element.id, selectedElementIds: [element.id] },
            ),
          );
          return element.id;
        },

        updateCanvasElement: (elementId, patch) => {
          const state = get();
          const elements = state.draft.elements.map((element) => {
            if (element.id !== elementId) return element;
            const nextStyle = patch.style ? { ...element.style, ...patch.style } : element.style;
            const nextContent = patch.content
              ? ({ ...element.content, ...patch.content } as CanvasElement["content"])
              : element.content;
            return {
              ...element,
              name: patch.name ?? element.name,
              style: nextStyle,
              content: nextContent,
            } as CanvasElement;
          });
          set(commitDraft({ ...state.draft, elements }));
        },

        updateCanvasElementContent: (elementId, patch) => {
          const state = get();
          const elements = state.draft.elements.map((element) =>
            element.id === elementId
              ? ({ ...element, content: { ...element.content, ...patch } } as CanvasElement)
              : element,
          );
          set(commitDraft({ ...state.draft, elements }));
        },

        moveResizeElement: (elementId, viewport, patch) => {
          const state = get();
          const elements = state.draft.elements.map((element) => {
            if (element.id !== elementId) return element;
            const current = element.layout[viewport];
            const nextLayout: ElementLayout = {
              x: Math.max(0, Math.round(patch.x ?? current.x)),
              y: Math.max(0, Math.round(patch.y ?? current.y)),
              width: Math.max(24, Math.round(patch.width ?? current.width)),
              height: Math.max(24, Math.round(patch.height ?? current.height)),
              zIndex: Math.max(0, Math.min(200, Math.round(patch.zIndex ?? current.zIndex))),
              hidden: patch.hidden ?? current.hidden,
              locked: patch.locked ?? current.locked,
            };
            return {
              ...element,
              layout: { ...element.layout, [viewport]: nextLayout },
            };
          });
          set(commitDraft({ ...state.draft, elements }));
        },

        bringForward: (elementId) => {
          const state = get();
          const zValues = [...new Set(state.draft.elements.map((el) => el.layout.desktop.zIndex))].sort(
            (a, b) => a - b,
          );
          const target = state.draft.elements.find((el) => el.id === elementId);
          if (!target) return;
          const index = zValues.indexOf(target.layout.desktop.zIndex);
          const nextZ = zValues[index + 1];
          if (nextZ === undefined) return;
          set(
            commitDraft({
              ...state.draft,
              elements: state.draft.elements.map((el) =>
                el.id === elementId
                  ? {
                      ...el,
                      layout: {
                        desktop: { ...el.layout.desktop, zIndex: nextZ },
                        mobile: { ...el.layout.mobile, zIndex: nextZ },
                      },
                    }
                  : el,
              ),
            }),
          );
        },

        sendBackward: (elementId) => {
          const state = get();
          const zValues = [...new Set(state.draft.elements.map((el) => el.layout.desktop.zIndex))].sort(
            (a, b) => a - b,
          );
          const target = state.draft.elements.find((el) => el.id === elementId);
          if (!target) return;
          const index = zValues.indexOf(target.layout.desktop.zIndex);
          const nextZ = zValues[index - 1];
          if (nextZ === undefined) return;
          set(
            commitDraft({
              ...state.draft,
              elements: state.draft.elements.map((el) =>
                el.id === elementId
                  ? {
                      ...el,
                      layout: {
                        desktop: { ...el.layout.desktop, zIndex: nextZ },
                        mobile: { ...el.layout.mobile, zIndex: nextZ },
                      },
                    }
                  : el,
              ),
            }),
          );
        },

        bringToFront: (elementId) => {
          const state = get();
          const target = state.draft.elements.find((element) => element.id === elementId);
          if (!target) return;
          const ordered = [
            ...state.draft.elements.filter((element) => element.id !== elementId)
              .sort((a, b) => a.layout.desktop.zIndex - b.layout.desktop.zIndex),
            target,
          ];
          const zIndexes = new Map(ordered.map((element, index) => [element.id, index]));
          set(commitDraft({
            ...state.draft,
            elements: state.draft.elements.map((element) => {
              const zIndex = zIndexes.get(element.id) ?? element.layout.desktop.zIndex;
              return {
                ...element,
                layout: {
                  desktop: { ...element.layout.desktop, zIndex },
                  mobile: { ...element.layout.mobile, zIndex },
                },
              };
            }),
          }));
        },

        sendToBack: (elementId) => {
          const state = get();
          const target = state.draft.elements.find((element) => element.id === elementId);
          if (!target) return;
          const ordered = [
            target,
            ...state.draft.elements.filter((element) => element.id !== elementId)
              .sort((a, b) => a.layout.desktop.zIndex - b.layout.desktop.zIndex),
          ];
          const zIndexes = new Map(ordered.map((element, index) => [element.id, index]));
          set(commitDraft({
            ...state.draft,
            elements: state.draft.elements.map((element) => {
              const zIndex = zIndexes.get(element.id) ?? element.layout.desktop.zIndex;
              return {
                ...element,
                layout: {
                  desktop: { ...element.layout.desktop, zIndex },
                  mobile: { ...element.layout.mobile, zIndex },
                },
              };
            }),
          }));
        },

        alignCanvasElements: (elementIds, viewport, alignment) => {
          const state = get();
          const selected = state.draft.elements.filter((element) => elementIds.includes(element.id));
          if (selected.length === 0) return;
          const layouts = selected.map((element) => element.layout[viewport]);
          const left = Math.min(...layouts.map((layout) => layout.x));
          const right = Math.max(...layouts.map((layout) => layout.x + layout.width));
          const top = Math.min(...layouts.map((layout) => layout.y));
          const bottom = Math.max(...layouts.map((layout) => layout.y + layout.height));
          const centerX = (left + right) / 2;
          const patchFor = (element: CanvasElement): Partial<ElementLayout> => {
            const layout = element.layout[viewport];
            if (alignment === "left") return { x: left };
            if (alignment === "right") return { x: right - layout.width };
            if (alignment === "center") return { x: Math.round(centerX - layout.width / 2) };
            const canvasWidth = viewport === "mobile" ? CANVAS_MOBILE_WIDTH : CANVAS_DESKTOP_WIDTH;
            const canvasHeight = viewport === "mobile"
              ? state.draft.pageStyle.mobileHeight
              : state.draft.pageStyle.desktopHeight;
            const groupWidth = right - left;
            const groupHeight = bottom - top;
            const offsetX = Math.max(0, Math.round((canvasWidth - groupWidth) / 2) - left);
            const offsetY = Math.max(0, Math.round((canvasHeight - groupHeight) / 2) - top);
            return { x: layout.x + offsetX, y: layout.y + offsetY };
          };
          const elements = state.draft.elements.map((element) => {
            if (!elementIds.includes(element.id)) return element;
            return {
              ...element,
              layout: {
                ...element.layout,
                [viewport]: { ...element.layout[viewport], ...patchFor(element) },
              },
            };
          });
          set(commitDraft({ ...state.draft, elements }));
        },

        distributeCanvasElements: (elementIds, viewport, axis) => {
          const state = get();
          const selected = state.draft.elements
            .filter((element) => elementIds.includes(element.id))
            .sort((a, b) =>
              axis === "horizontal"
                ? a.layout[viewport].x - b.layout[viewport].x
                : a.layout[viewport].y - b.layout[viewport].y,
            );
          if (selected.length < 3) return;
          const first = selected[0].layout[viewport];
          const last = selected[selected.length - 1].layout[viewport];
          const start = axis === "horizontal" ? first.x : first.y;
          const end = axis === "horizontal" ? last.x + last.width : last.y + last.height;
          const totalSize = selected.reduce(
            (sum, element) => sum + (axis === "horizontal" ? element.layout[viewport].width : element.layout[viewport].height),
            0,
          );
          const gap = (end - start - totalSize) / (selected.length - 1);
          if (gap < 0) return;
          let cursor = start;
          const positions = new Map<string, number>();
          for (const element of selected) {
            const layout = element.layout[viewport];
            positions.set(element.id, Math.round(cursor));
            cursor += (axis === "horizontal" ? layout.width : layout.height) + gap;
          }
          const elements = state.draft.elements.map((element) => {
            const position = positions.get(element.id);
            if (position === undefined) return element;
            return {
              ...element,
              layout: {
                ...element.layout,
                [viewport]: {
                  ...element.layout[viewport],
                  [axis === "horizontal" ? "x" : "y"]: position,
                },
              },
            };
          });
          set(commitDraft({ ...state.draft, elements }));
        },

        duplicateCanvasElement: (elementId) => {
          const state = get();
          if (state.draft.elements.length >= 60) return null;
          const index = state.draft.elements.findIndex((el) => el.id === elementId);
          if (index === -1) return null;
          const maxZ = state.draft.elements.reduce(
            (max, el) => Math.max(max, el.layout.desktop.zIndex, el.layout.mobile.zIndex),
            0,
          );
          const copy: CanvasElement = structuredClone(state.draft.elements[index]);
          copy.id = createElementId(copy.type);
          copy.layout.desktop = {
            ...copy.layout.desktop,
            x: copy.layout.desktop.x + 24,
            y: copy.layout.desktop.y + 24,
            zIndex: maxZ + 1,
          };
          copy.layout.mobile = {
            ...copy.layout.mobile,
            x: Math.min(copy.layout.mobile.x + 12, 340),
            y: copy.layout.mobile.y + 24,
            zIndex: maxZ + 1,
          };
          const elements = [...state.draft.elements];
          elements.splice(index + 1, 0, copy);
          set(commitDraft(
            { ...state.draft, elements },
            { selectedElementId: copy.id, selectedElementIds: [copy.id] },
          ));
          return copy.id;
        },

        deleteCanvasElement: (elementId) => {
          const state = get();
          const elements = state.draft.elements.filter((el) => el.id !== elementId);
          set(
            commitDraft(
              { ...state.draft, elements },
              {
                selectedElementId:
                  state.selectedElementId === elementId
                    ? (elements[0]?.id ?? null)
                    : state.selectedElementId,
                selectedElementIds:
                  state.selectedElementIds.includes(elementId)
                    ? state.selectedElementIds.filter((id) => id !== elementId).length
                      ? state.selectedElementIds.filter((id) => id !== elementId)
                      : elements[0] ? [elements[0].id] : []
                    : state.selectedElementIds,
              },
            ),
          );
        },

        selectElement: (elementId, additive = false) => {
          if (!elementId) {
            set({ selectedElementId: null, selectedElementIds: [] });
            return;
          }
          const selected = get().selectedElementIds;
          if (!additive) {
            set({ selectedElementId: elementId, selectedElementIds: [elementId] });
            return;
          }
          if (selected.includes(elementId)) {
            const remaining = selected.filter((id) => id !== elementId);
            set({
              selectedElementId: get().selectedElementId === elementId
                ? remaining[remaining.length - 1] ?? null
                : get().selectedElementId,
              selectedElementIds: remaining,
            });
          } else {
            set({ selectedElementId: elementId, selectedElementIds: [...selected, elementId] });
          }
        },

        setSnapToGrid: (enabled) => set({ snapToGrid: enabled }),

        autoLayoutMobileFromDesktop: () => {
          const state = get();
          set(
            commitDraft({
              ...state.draft,
              elements: autoLayoutMobile(state.draft.elements),
            }),
          );
        },

        addSection: (type, atIndex) => {
          const section = createDefaultSection(type);
          const sections = [...get().draft.sections];
          const index = atIndex === undefined ? sections.length : Math.max(0, Math.min(atIndex, sections.length));
          sections.splice(index, 0, section);
          set(commitDraft({ ...get().draft, sections }, { selectedSectionId: section.id }));
          return section.id;
        },

        removeSection: (sectionId) => {
          const state = get();
          if (state.draft.sections.length <= 1) return;
          const sections = state.draft.sections.filter((section) => section.id !== sectionId);
          const selectedSectionId =
            state.selectedSectionId === sectionId ? (sections[0]?.id ?? null) : state.selectedSectionId;
          set(commitDraft({ ...state.draft, sections }, { selectedSectionId }));
        },

        duplicateSection: (sectionId) => {
          const state = get();
          const index = state.draft.sections.findIndex((section) => section.id === sectionId);
          if (index === -1 || state.draft.sections.length >= 20) return null;
          const copy: Section = {
            ...structuredClone(state.draft.sections[index]),
            id: createSectionId(state.draft.sections[index].type),
          };
          const sections = [...state.draft.sections];
          sections.splice(index + 1, 0, copy);
          set(commitDraft({ ...state.draft, sections }, { selectedSectionId: copy.id }));
          return copy.id;
        },

        updateSectionData: (sectionId, patch) => {
          const state = get();
          const sections = state.draft.sections.map((section) =>
            section.id === sectionId
              ? ({ ...section, data: { ...section.data, ...patch } } as Section)
              : section,
          );
          set(commitDraft({ ...state.draft, sections }));
        },

        updateSectionStyle: (sectionId, patch) => {
          const state = get();
          const sections = state.draft.sections.map((section) =>
            section.id === sectionId
              ? {
                  ...section,
                  style: { ...DEFAULT_SECTION_STYLE, ...section.style, ...patch },
                }
              : section,
          );
          set(commitDraft({ ...state.draft, sections }));
        },

        reorderSections: (activeId, overId) => {
          if (activeId === overId) return;
          const sections = get().draft.sections;
          const from = sections.findIndex((section) => section.id === activeId);
          const to = sections.findIndex((section) => section.id === overId);
          if (from === -1 || to === -1) return;
          set(commitDraft({ ...get().draft, sections: arrayMove(sections, from, to) }));
        },

        reorderSectionItems: (sectionId, itemKey, fromIndex, toIndex) => {
          if (fromIndex === toIndex) return;
          const state = get();
          const sections = state.draft.sections.map((section) => {
            if (section.id !== sectionId) return section;
            if (itemKey === "chambers" && section.type === "chamber") {
              if (fromIndex < 0 || fromIndex >= section.data.chambers.length) return section;
              if (toIndex < 0 || toIndex >= section.data.chambers.length) return section;
              return {
                ...section,
                data: {
                  ...section.data,
                  chambers: arrayMove(section.data.chambers, fromIndex, toIndex),
                },
              };
            }
            if (itemKey === "services" && section.type === "services") {
              if (fromIndex < 0 || fromIndex >= section.data.items.length) return section;
              if (toIndex < 0 || toIndex >= section.data.items.length) return section;
              return {
                ...section,
                data: {
                  ...section.data,
                  items: arrayMove(section.data.items, fromIndex, toIndex),
                },
              };
            }
            return section;
          });
          set(commitDraft({ ...state.draft, sections }));
        },

        setTemplate: (templateId) => set(commitDraft({ ...get().draft, templateId })),

        toggleSectionEnabled: (sectionId) => {
          const sections = get().draft.sections.map((section) =>
            section.id === sectionId ? { ...section, enabled: !section.enabled } : section,
          );
          set(commitDraft({ ...get().draft, sections }));
        },

        selectSection: (sectionId) => set({ selectedSectionId: sectionId }),

        markSaved: (expectedDraft, savedAt) => {
          const state = get();
          // Ignore stale responses if the doctor typed while the save was in flight.
          if (expectedDraft && state.draft !== expectedDraft) {
            set({ saveStatus: "idle" });
            return;
          }
          const now = savedAt ?? new Date().toISOString();
          set({
            savedDraft: state.draft,
            isDirty: false,
            saveStatus: "saved",
            lastSavedAt: now,
            saveError: null,
          });
        },

        discardUnsavedChanges: () => {
          const state = get();
          if (!state.isDirty) return;
          const selectedId = state.draft.elements.some((element) => element.id === state.selectedElementId)
            ? state.selectedElementId
            : state.savedDraft.elements[0]?.id ?? null;
          const selectedElementIds = selectedId ? [selectedId] : [];
          set(commitDraft(state.savedDraft, { selectedElementId: selectedId, selectedElementIds }));
        },

        setSaveStatus: (status, error = null) =>
          set({ saveStatus: status, saveError: error }),

        undo: () => {
          if (useEditorStore.temporal.getState().pastStates.length === 0) return;
          useEditorStore.temporal.getState().undo();
          const state = get();
          const elementIds = new Set(state.draft.elements.map((element) => element.id));
          const selectedElementIds = state.selectedElementIds.filter((id) => elementIds.has(id));
          const selectedElementId = state.selectedElementId && elementIds.has(state.selectedElementId)
            ? state.selectedElementId
            : selectedElementIds[selectedElementIds.length - 1] ?? state.draft.elements[0]?.id ?? null;
          set({
            selectedElementId,
            selectedElementIds: selectedElementIds.length ? selectedElementIds : selectedElementId ? [selectedElementId] : [],
            isDirty: !isSameContent(state.draft, state.savedDraft),
            saveStatus: "idle",
          });
        },

        redo: () => {
          if (useEditorStore.temporal.getState().futureStates.length === 0) return;
          useEditorStore.temporal.getState().redo();
          const state = get();
          const elementIds = new Set(state.draft.elements.map((element) => element.id));
          const selectedElementIds = state.selectedElementIds.filter((id) => elementIds.has(id));
          const selectedElementId = state.selectedElementId && elementIds.has(state.selectedElementId)
            ? state.selectedElementId
            : selectedElementIds[selectedElementIds.length - 1] ?? state.draft.elements[0]?.id ?? null;
          set({
            selectedElementId,
            selectedElementIds: selectedElementIds.length ? selectedElementIds : selectedElementId ? [selectedElementId] : [],
            isDirty: !isSameContent(state.draft, state.savedDraft),
            saveStatus: "idle",
          });
        },
      };
    },
    {
      limit: 100,
      // Only draft changes enter undo history; UI selection and save flags never do.
      partialize: (state) => ({ draft: state.draft }),
      equality: (pastState, currentState) =>
        Boolean(pastState.draft && currentState.draft) &&
        isSameContent(pastState.draft, currentState.draft),
    },
  ),
);

/** Reactive selectors for undo/redo availability backed by zundo's temporal store. */
export const selectPastCount = (state: { pastStates: unknown[] }) => state.pastStates.length;
export const selectFutureCount = (state: { futureStates: unknown[] }) => state.futureStates.length;
