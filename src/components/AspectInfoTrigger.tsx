"use client";

import { useId, useState } from "react";
import AspectInfoModal from "@/components/AspectInfoModal";
import { QuestionCircle } from "react-bootstrap-icons";

const AspectInfoTrigger = ({ aspectKey }: { aspectKey: string }) => {
    const [visible, setVisible] = useState(false);
    const modalId = useId();

    return (
        <div
            className="rma-score-modal-anchor"
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => setVisible(false)}
        >
            <button
                type="button"
                className="rma-score-q"
                aria-label={`What does ${aspectKey} measure?`}
                aria-expanded={visible}
                aria-controls={modalId}
                onClick={() => setVisible(o => !o)}
            >
                <QuestionCircle />
            </button>

            <AspectInfoModal id={modalId} open={visible} aspect={aspectKey} />
        </div>
    );
};

export default AspectInfoTrigger;