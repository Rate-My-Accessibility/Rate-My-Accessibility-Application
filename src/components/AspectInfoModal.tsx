"use client";

type AspectInfoModalProps = {
    id: string;
    open: boolean;
    aspect: string;
};

const ASPECT_DESCRIPTIONS: Record<string, string> = {
    speed: "How quickly the elevator travels, including door open/close time. 1 = very slow, 10 = very fast.",
    size: "How much room there is for people, wheelchairs, scooters, etc. 1 = very cramped, 10 = very spacious.",
    availability: "How often is this elevator working. 1 = often out of service, 10 = almost always working",
    crowding: "How often do people use this elevator. 1 = very often, 10 = rarely",
    reliability: "How consistent does this elevator work without problems. 1 = unreliable, 10 = very reliable",
    cleanliness: "How clean the elevator is. 1 = very dirty, 10 = very clean."
};

const AspectInfoModal = ({ id, open, aspect }: AspectInfoModalProps) => {
    if (!open) return null;

    const description =
        ASPECT_DESCRIPTIONS[aspect.toLowerCase()] ??
        `${aspect} rates this aspect of the elevator.`;

    return (
        <div className="rma-score-modal" id={id} role="tooltip">
            <p className="rma-score-modal-aspect my-0">{description}</p>
        </div>
    );
};

export default AspectInfoModal;