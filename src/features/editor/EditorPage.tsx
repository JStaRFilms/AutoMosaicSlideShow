"use client";

import { useMemo, useState } from "react";
import { Header } from "@/components/ui/Header";
import { ControlsSidebar } from "@/components/ui/ControlsSidebar";
import { PreviewCanvas } from "@/components/ui/PreviewCanvas";
import { TimelinePanel } from "@/components/ui/TimelinePanel";
import { ExportDialog } from "@/components/ui/ExportDialog";
import { SaveProjectDialog } from "@/components/ui/SaveProjectDialog";
import { DraftRecoveryDialog } from "@/components/ui/DraftRecoveryDialog";
import { Uploader } from "@/features/upload/Uploader";
import { useEditorStore } from "@/stores/editor-store";
import { compositionProps, generateSlides } from "@/features/layout/LayoutEngine";

export function EditorPage() {
    const { images, config } = useEditorStore();
    const [dialog, setDialog] = useState<"save" | "export" | "settings" | null>(null);
    const input = useMemo(() => compositionProps(config, generateSlides(images, config)), [images, config]);
    const close = () => setDialog(null);

    return (
        <div className="h-dvh flex flex-col overflow-hidden bg-background text-primary">
            <Header onExport={() => setDialog("export")} onSave={() => setDialog("save")}
                onSettings={() => setDialog(dialog === "settings" ? null : "settings")} />
            <main className="flex-1 flex min-h-0 relative">
                <div className={`md:block md:static absolute inset-0 z-20 md:z-auto md:w-72 shrink-0 ${dialog === "settings" ? "" : "hidden"}`}>
                    <ControlsSidebar onClose={close} />
                </div>
                <div className="flex-1 flex flex-col min-w-0">
                    {!images.length ? (
                        <div className="flex-1 flex items-center justify-center p-6">
                            <Uploader className="max-w-xl w-full" />
                        </div>
                    ) : (
                        <>
                            <PreviewCanvas input={input} />
                            <TimelinePanel />
                        </>
                    )}
                </div>
            </main>
            {dialog === "export" && <ExportDialog input={input} onClose={close} />}
            {dialog === "save" && <SaveProjectDialog slides={input.slides} onClose={close} />}
            <DraftRecoveryDialog />
        </div>
    );
}
