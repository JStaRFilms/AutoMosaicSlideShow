import { Columns2, LayoutGrid, Layers, Shuffle, Dices, X } from "lucide-react";
import { useEditorStore } from "@/stores/editor-store";
import { RESOLUTION_PRESETS, type ResolutionPreset, type TransitionType } from "@/lib/types";

const styles = [
    { id: "grid", icon: LayoutGrid, label: "Grid" },
    { id: "hero", icon: Columns2, label: "Hero" },
    { id: "stacked", icon: Layers, label: "Stack" },
    { id: "scattered", icon: Shuffle, label: "Scatter" },
];

const transitions: [TransitionType, string][] = [
    ["fade", "Fade"], ["wipe", "Wipe"], ["slide-left", "Left"],
    ["slide-right", "Right"], ["slide-up", "Up"], ["slide-down", "Down"],
];

const section = "space-y-4 p-4 border-b border-border";
const heading = "text-[11px] uppercase tracking-widest font-semibold text-secondary";
const option = "flex items-center justify-center gap-2 border border-zinc-700 rounded-md py-2 hover:bg-surface-highlight aria-pressed:bg-blue-500/15 aria-pressed:text-blue-300 aria-pressed:border-blue-500/60";
const field = "rounded-md bg-background border border-zinc-700 px-2 py-1.5 text-primary";

function toggle<T>(list: T[], value: T) {
    return list.includes(value) ? list.filter(t => t !== value) : [...list, value];
}

export function ControlsSidebar({ onClose }: { onClose: () => void }) {
    const { config, updateConfig } = useEditorStore();
    const { allowedStyles, enabledTransitions, density, fit, gapSize, totalDurationSeconds } = config;
    return (
        <aside className="h-full overflow-y-auto border-r border-border bg-surface text-xs accent-blue-500">
            <section className={section}>
                <div className="flex items-center justify-between">
                    <h2 className={heading}>Canvas</h2>
                    <button className="md:hidden p-2" aria-label="Close settings" onClick={onClose}><X size={18} /></button>
                </div>
                <select aria-label="Resolution" className={`${field} w-full`} value={config.resolution}
                    onChange={e => updateConfig("resolution", e.target.value as ResolutionPreset)}>
                    {Object.entries(RESOLUTION_PRESETS).map(([key, preset]) =>
                        <option key={key} value={key}>{preset.label}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                    {(["cover", "contain"] as const).map(mode =>
                        <button key={mode} className={option} aria-pressed={fit === mode}
                            onClick={() => updateConfig("fit", mode)}>{mode === "cover" ? "Fill tiles" : "Fit entire photo"}</button>)}
                </div>
                <div className="flex gap-4 items-end">
                    <label className="flex-1">Spacing <span className="float-right text-secondary">{gapSize} px</span>
                        <input className="w-full block mt-2" type="range" min={0} max={100} value={gapSize}
                            onChange={e => updateConfig("gapSize", e.target.valueAsNumber)} />
                    </label>
                    <input aria-label="Background colour" type="color" value={config.backgroundColor}
                        className="size-8 bg-transparent" onChange={e => updateConfig("backgroundColor", e.target.value)} />
                </div>
            </section>
            <section className={section}>
                <div className="flex justify-between items-center">
                    <h2 className={heading}>Layout mix</h2>
                    <button className="text-blue-400 flex gap-1.5 items-center" onClick={() => updateConfig("seed", config.seed + 1)}>
                        <Dices size={15} /> Remix {config.seed}
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {styles.map(({ id, label, icon: Icon }) =>
                        <button key={id} className={option} aria-pressed={allowedStyles.includes(id)}
                            disabled={allowedStyles.includes(id) && allowedStyles.length === 1}
                            onClick={() => updateConfig("allowedStyles", toggle(allowedStyles, id))}>
                            <Icon size={15} />{label}
                        </button>)}
                </div>
                <label className="block">Photos per slide <span className="float-right text-secondary">About {density}</span>
                    <input className="block mt-2 w-full" type="range" min={1} max={6} value={density}
                        onChange={e => updateConfig("density", e.target.valueAsNumber)} />
                </label>
            </section>
            <section className={section}>
                <h2 className={heading}>Timing</h2>
                <div className="flex items-center gap-3">
                    <label className="flex-1">Seconds
                        <input className={`${field} block mt-2 w-full`} type="number" min={1} max={3600}
                            defaultValue={totalDurationSeconds}
                            onChange={e => {
                                if (e.target.validity.valid && e.target.value) updateConfig("totalDurationSeconds", e.target.valueAsNumber);
                            }}
                            onBlur={e => { e.target.value = String(totalDurationSeconds); }} />
                    </label>
                    <label className="flex-1">Frame rate
                        <select className={`${field} block mt-2 w-full`} value={config.fps}
                            onChange={e => updateConfig("fps", e.target.value === "60" ? 60 : 30)}>
                            <option value="30">30 fps</option><option value="60">60 fps</option>
                        </select>
                    </label>
                </div>
                <div className="flex justify-between">
                    <h2 className={heading}>Transitions</h2>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={config.randomizeTransitions}
                        onChange={e => updateConfig("randomizeTransitions", e.target.checked)} />Shuffle</label>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {transitions.map(([id, label]) =>
                        <button key={id} className={option} aria-pressed={enabledTransitions.includes(id)}
                            onClick={() => updateConfig("enabledTransitions", toggle(enabledTransitions, id))}>{label}</button>)}
                </div>
                <button className="text-blue-400" onClick={() => updateConfig("enabledTransitions", [])}>
                    {enabledTransitions.length ? "Use cuts only" : "Cuts only"}
                </button>
            </section>
        </aside>
    );
}
