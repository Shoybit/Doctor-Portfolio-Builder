import { arrayMove } from "@dnd-kit/sortable";
import { create } from "zustand";
import { temporal } from "zundo";
import {
  type Section,
  type SectionData,
  type SectionType,
  type SiteContent,
  type TemplateId,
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
  draft: SiteContent;
  /** Snapshot of the last persisted draft, used to derive `isDirty` (including after undo/redo). */
  savedDraft: SiteContent;
  selectedSectionId: string | null;
  isDirty: boolean;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  saveError: string | null;

  hydrate: (initial: EditorInitialState) => void;
  setDraft: (draft: SiteContent) => void;
  addSection: (type: SectionType, atIndex?: number) => string;
  removeSection: (sectionId: string) => void;
  duplicateSection: (sectionId: string) => string | null;
  updateSectionData: <T extends SectionType>(
    sectionId: string,
    patch: Partial<SectionData<T>>,
  ) => void;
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
  templateId: "classic-clinic",
  slug: "new-site",
  title: "Untitled Portfolio",
  seoTitle: "",
  seoDescription: "",
  sections: [],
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
        draft: EMPTY_DRAFT,
        savedDraft: EMPTY_DRAFT,
        selectedSectionId: null,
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
            draft: clean,
            savedDraft: clean,
            selectedSectionId: clean.sections[0]?.id ?? null,
            isDirty: false,
            saveStatus: "idle",
            lastSavedAt: initial.lastSavedAt ?? null,
            saveError: null,
          });
          useEditorStore.temporal.getState().clear();
        },

        setDraft: (draft) => set(commitDraft(draft)),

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

        setSaveStatus: (status, error = null) =>
          set({ saveStatus: status, saveError: error }),

        undo: () => {
          if (useEditorStore.temporal.getState().pastStates.length === 0) return;
          useEditorStore.temporal.getState().undo();
          const state = get();
          set({ isDirty: !isSameContent(state.draft, state.savedDraft), saveStatus: "idle" });
        },

        redo: () => {
          if (useEditorStore.temporal.getState().futureStates.length === 0) return;
          useEditorStore.temporal.getState().redo();
          const state = get();
          set({ isDirty: !isSameContent(state.draft, state.savedDraft), saveStatus: "idle" });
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
