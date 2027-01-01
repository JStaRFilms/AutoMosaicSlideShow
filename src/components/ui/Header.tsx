import { Download, FolderOpen, PanelsTopLeft, Save, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useEditorStore } from "@/stores/editor-store";

interface HeaderProps {
    onExport: () => void;
    onSave: () => void;
    onSettings: () => void;
}

export function Header({ onExport, onSave, onSettings }: HeaderProps) {
    const { config, images, isDirty } = useEditorStore();
    return (
        <header className="h-14 shrink-0 px-3 md:px-5 border-b border-border bg-surface flex items-center gap-3">
            <PanelsTopLeft className="size-6 text-blue-400" />
            <strong className="tracking-tight">AutoMosaic</strong>
            <span className="hidden md:block text-sm border-l border-zinc-700 pl-4 ml-2 truncate text-secondary">
                {config.name}{isDirty && " •"}
            </span>
            <nav className="ml-auto flex items-center gap-1 sm:gap-3 text-xs font-medium">
                <button aria-label="Settings" onClick={onSettings} className="md:hidden p-2"><SlidersHorizontal size={17} /></button>
                <Link aria-label="Projects" href="/projects" className="flex gap-2 p-2 items-center hover:text-blue-400">
                    <FolderOpen size={16} /><span className="hidden sm:inline">Projects</span>
                </Link>
                <button aria-label="Save" onClick={onSave} disabled={!images.length}
                    className="flex items-center gap-2 p-2 disabled:opacity-40 hover:text-blue-400">
                    <Save size={16} /><span className="hidden sm:inline">Save</span>
                </button>
                <button onClick={onExport} disabled={!images.length}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-3 py-2 rounded-md text-white disabled:opacity-50">
                    <Download size={15} />Export
                </button>
            </nav>
        </header>
    );
}
