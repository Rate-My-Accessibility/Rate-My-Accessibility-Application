"use client";

type AspectInfoModalProps = {
    id: string;
    open: boolean;
    aspect: string;
};

const ASPECT_DESCRIPTIONS: Record<string, string> = {
    // Elevator aspects
    speed: "How quickly the elevator moves between floors, including when called. 10 = fast, 1 = painfully slow.",
    size: "How much room the elevator has. Consider whether you could fit a wheelchair or luggage inside the cab comfortably. 10 = very spacious, 1 = insufficient for the typical crowd.",
    availability: "How consistently the elevator is usable—is it often out of service? Are there restrictive after-hours? 10 = readily operational, 1 = frequently out of service.",
    crowding: "How full the car typically is. Is the number of elevators in this building insufficient for the usual crowd? 10 = comfortably accommodates demand, 1 = packed and cramped.",
    reliability: "Does the elevator work correctly and consistently? Or does it get stuck, skip floors, or malfunction? 10 = dependable and consistent, 1 = often breaks down or gets stuck.",
    cleanliness: "How well-kept the interior is. Are there stains, garbage, or signs of damage? Is the elevator visually consistent, with no stand-in parts? 10 = spotless, 1 = dirty or unmaintained.",
    // Ramp aspects
    steepness: "How steep the slope is. 10 = gentle, easy to climb; 1 = very steep, hard on your arms or motor.",
    width: "How wide the ramp is. 10 = roomy — a wheelchair plus a companion (or stroller/luggage) pass easily; 1 = barely fits one person.",
    path: "How long and direct the route is. 10 = short, straight, and clear; 1 = long, winding, tight turns, or obstructed.",
    surface: "How smooth and grippy the surface is. 10 = smooth and safe to roll on; 1 = cracked, bumpy, or slippery.",
    shelter: "How protected it is from weather. 10 = fully covered; 1 = fully exposed to rain.",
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