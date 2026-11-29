"use client";

type AspectInfo = { label: string; value: number | null; weight?: number };
// We need to include some react-bootstrap Modal properties for show/hide behavior
type ScoreArgs = {
    id: string;
    open: boolean;
    count: number;
    aspects: AspectInfo[];
}

const ScoreInfoModal = ({ open, count, aspects }: ScoreArgs) => {
    if (!open) return null;

    return (
        <div className="rma-score-modal">
            <p className="rma-score-modal-title mb-0">AccessScore: weighted average</p>
            <div className="rma-score-modal-rows">
                {aspects.map(a => (
                    <div key={a.label} className="rma-score-modal-row">
                        <span>
                            {a.label}
                            {a.weight != null && <span className="w"> · {a.weight}%</span>}
                        </span>
                        <span className="fw-semibold">
                            {a.value === null ? "Not rated" : a.value.toFixed(1)}
                        </span>
                    </div>
                ))}
            </div>
            <p className="rma-score-modal-foot mb-0">
                {count} review{count === 1 ? "" : "s"} · reviews can rate any/all aspects
            </p>
        </div>
    )
}

export default ScoreInfoModal;
export type { AspectInfo };