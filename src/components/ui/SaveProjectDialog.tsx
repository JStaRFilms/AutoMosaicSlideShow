
"use client";

import type { SlideConfig } from "@/lib/types";
import { snapshot } from "@/features/editor/snapshot";
import { useState } from "react";
import { X, Save, Loader2, Check } from "lucide-react";
import { useEditorStore } from "@/stores/editor-store";
import { useProjectStore } from "@/stores/project-store";

interface SaveProjectDialogProps {
    slides: SlideConfig[];
    onClose: () => void;
}

export function SaveProjectDialog({ slides, onClose }: SaveProjectDialogProps) {
    const images = useEditorStore((s) => s.images);
    const config = useEditorStore((s) => s.config);
    const currentProjectId = useEditorStore((s) => s.currentProjectId);
    const openProject = useEditorStore((s) => s.openProject);
    const addProject = useProjectStore((s) => s.addProject);

    const [name, setName] = useState(config.name);
    const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");

    const handleSave = async () => {
        setStatus("saving");

        try {
            const project = { ...await snapshot(images, slides), config: { ...config, name } };
            const isUpdate = !!currentProjectId;
            const endpoint = isUpdate
                ? `/api/projects/${currentProjectId}`
                : "/api/projects";
            const method = isUpdate ? "PUT" : "POST";

            const res = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    thumbnailUrl: project.images[0]?.url,
                    data: JSON.stringify(project)
                })
            });

            if (!res.ok) throw new Error("Failed to save project");

            const savedProject = await res.json();

            // Only add to list if it's a new project
            if (!isUpdate) {
                addProject(savedProject);
            }

            // Track this as the current project
            openProject(savedProject.id, project.config, project.images);

            setStatus("success");
            setTimeout(() => {
                onClose();
                setStatus("idle");
            }, 1500);

        } catch (error) {
            console.error(error);
            setStatus("error");
        }
    };


    return (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
                <div className="border-b border-border p-4 flex items-center justify-between bg-surface-highlight">
                    <h3 className="font-semibold text-primary">Save Project</h3>
                    <button disabled={status === "saving"} onClick={onClose} className="text-secondary hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div>
                        <label className="text-xs text-secondary mb-1 block">Project Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-black/20 border border-surface-highlight rounded px-3 py-2 text-primary focus:border-accent outline-none"
                            placeholder="My Awesome Mosaic"
                        />
                    </div>

                    {status === "error" && (
                        <p className="text-danger text-sm">Failed to save project. Please try again.</p>
                    )}

                    <div className="flex justify-end gap-2 mt-4">
                        <button
                            disabled={status === "saving"}
                            onClick={onClose}
                            className="px-4 py-2 rounded text-secondary hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!name.trim() || status === "saving" || status === "success"}
                            className={`px-6 py-2 rounded font-medium flex items-center gap-2 transition-all ${status === "success"
                                ? "bg-green-500 text-black"
                                : "bg-primary text-black hover:bg-white"
                                }`}
                        >
                            {status === "saving" ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Saving...
                                </>
                            ) : status === "success" ? (
                                <>
                                    <Check className="w-4 h-4" />
                                    Saved!
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    Save Project
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
