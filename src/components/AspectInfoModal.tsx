"use client";

type AspectInfoModalProps = {
    id: string;
    open: boolean;
    aspect: string;
};

const ASPECT_DESCRIPTIONS: Record<string, string> = {
    speed: "Speed measures how fast the elevator is. 10 is very fast.",
    size: "Size measures how roomy the elevator is. 10 is very spacious.",
    availability: "Availability measures how available this elevator is. 10 is very available",
    crowding: "Crowding measures how many people use this elevator. 10 is a lot of people",
    reliability: "Reliability measures how reliable this elevator is. 10 is very reliable",
    cleanliness: "Cleanliness measures how clean this elevator is. 10 is very clean."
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