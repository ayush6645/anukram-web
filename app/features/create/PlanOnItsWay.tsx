import { GreyLine } from "~/components/common/PageLoading";
import { Loader } from "~/components/common/Loader";
import "./PlanOnItsWay.css";

/** While the AI writes: the shape of a plan that is not there yet. */
export function PlanOnItsWay() {
  return (
    <div className="plan-on-its-way">
      <Loader label="Making your plan" />
      {[70, 62, 54].map((width, at) => (
        <section key={width}>
          <div className="plate">{at === 0 ? "Choosing your lessons" : "Waiting"}</div>
          <p aria-hidden="true">
            <GreyLine width={width} />
          </p>
        </section>
      ))}
    </div>
  );
}
