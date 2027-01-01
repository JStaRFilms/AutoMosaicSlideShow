import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_PROJECT_CONFIG, type FocalPoint, type ImageAsset, type ProjectConfig } from "@/lib/types";

interface EditorStore {
    currentProjectId: string | null;
    isDirty: boolean;
    images: ImageAsset[];
    config: ProjectConfig;
    openProject: (id: string, config: Partial<ProjectConfig>, images: ImageAsset[]) => void;
    resetEditor: () => void;
    addImageAssets: (assets: ImageAsset[]) => void;
    removeImage: (id: string) => void;
    clearImages: () => void;
    setImageFocalPoint: (imageId: string, focalPoint: FocalPoint) => void;
    reorderImages: (fromIndex: number, toIndex: number) => void;
    updateConfig: <K extends keyof ProjectConfig>(key: K, value: ProjectConfig[K]) => void;
}

function release(images: ImageAsset[]) {
    for (const image of images) {
        if (image.url.startsWith("blob:")) URL.revokeObjectURL(image.url);
    }
}

const initial = { currentProjectId: null, isDirty: false, images: [], config: DEFAULT_PROJECT_CONFIG };

export const useEditorStore = create<EditorStore>()(persist((set, get) => ({
    ...initial,
    openProject: (id, config, images) => {
        release(get().images);
        set({ currentProjectId: id, config: { ...DEFAULT_PROJECT_CONFIG, ...config }, images, isDirty: false });
    },
    resetEditor: () => {
        release(get().images);
        set(initial);
    },
    addImageAssets: assets => set(state => ({ images: [...state.images, ...assets], isDirty: true })),
    removeImage: id => {
        release(get().images.filter(img => img.id === id));
        set(state => ({ images: state.images.filter(img => img.id !== id), isDirty: true }));
    },
    clearImages: () => {
        release(get().images);
        set({ images: [], isDirty: true });
    },
    setImageFocalPoint: (id, focalPoint) => set(state => ({
        images: state.images.map(img => img.id === id ? { ...img, focalPoint } : img),
        isDirty: true,
    })),
    reorderImages: (from, to) => set(state => {
        const images = [...state.images];
        const [image] = images.splice(from, 1);
        images.splice(to, 0, image);
        return { images, isDirty: true };
    }),
    updateConfig: (key, value) => set(state => ({
        config: { ...state.config, [key]: value }, isDirty: true,
    })),
}), {
    name: "automosaic-storage",
    partialize: ({ config, isDirty, currentProjectId, images }) => ({
        config, isDirty, currentProjectId,
        images: images.map(({ id, url, width, height, focalPoint }) => ({ id, url, width, height, focalPoint })),
    }),
    merge: (saved, current) => {
        const draft = saved as Partial<EditorStore>;
        return { ...current, ...draft, config: { ...current.config, ...draft?.config } };
    },
}));
