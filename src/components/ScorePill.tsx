"use client";

import { useId, useState } from "react";
import { QuestionCircle } from "react-bootstrap-icons";
import accessScoreColor from "@/components/accessScoreColor";

import ScoreInfoModal, { AspectInfo } from "@/components/ScoreInfoModal";

type PillArgs = {
    score: number;
    count: number;
    aspects?: AspectInfo[];
}

const ScorePill = ({ score, count, aspects }: PillArgs) => {
    const [visible, setVisible] = useState(false);
    const modalId = useId();
    const pillStyle = {
        backgroundColor: accessScoreColor(score),
        color: "white",
        borderRadius: 99999,
        padding: "3px 14px",
        fontSize: "15px"
    };

    return (
        <div className="d-inline-flex align-items-center">
            <div className="fw-semibold" style={pillStyle} aria-label={`AccessScore ${score.toFixed(1)} out of 10, based on ${count} review${count === 1 ? '' : 's'}`}>
                {score.toFixed(1)}
            </div>
            <div className="text-secondary ms-1" style={{ fontSize: "13px" }}>
                ({count})
            </div>

            {aspects && (
                <div className="rma-score-modal-anchor" onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>
                    <button type="button" className="rma-score-q" aria-label="How was this AccessScore calculated?" aria-expanded={visible}  onClick={() => setVisible(o => !o)}>
                        <QuestionCircle />
                    </button>

                    <ScoreInfoModal id={modalId} open={visible} count={count} aspects={aspects} />
                </div>
            )}
        </div>
    );
}

export default ScorePill;
