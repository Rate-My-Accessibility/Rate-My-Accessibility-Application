import accessScoreColor from "@/components/accessScoreColor";
import { AspectInfo } from "@/components/ScoreInfoModal";

const AspectBar = ({ label, value, weight }: AspectInfo) => {
    return (
        <div className="rma-aspectbar">
            <div className="rma-aspectbar-label">
                <span>
                    {label}
                </span>
                {weight && 
                <span className="w"> · {weight}%</span>}
            </div>

            <div className="rma-aspectbar-progress" role="img">
                {value && <div className="rma-aspectbar-fill"
                           style={{ width: `${ (value / 10) * 100 }%`, backgroundColor: accessScoreColor(value) }} />}
            </div>

            <span className="rma-aspectbar-value">
                {value ? `${value.toFixed(1)} / 10` : "not yet rated"}
            </span>
        </div>
    )
}

export default AspectBar;