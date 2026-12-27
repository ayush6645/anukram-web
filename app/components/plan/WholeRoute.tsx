import type { Module } from "~/utils/studyPlan";
import { RouteMap } from "./RouteMap";
import { StopList } from "./StopList";
import "./WholeRoute.css";

/** The map of a plan, and under it every module with its lessons. */
export function WholeRoute({ modules, label }: Readonly<{ modules: Module[]; label: string }>) {
  return (
    <div className="whole-route">
      <div className="sheet only-wide">
        <RouteMap modules={modules} label={label} />
      </div>
      <section>
        {modules.map((module) => (
          <div key={module.title}>
            <h2 className={`plate line-${module.line}`}>{module.title}</h2>
            <StopList lessons={module.lessons} />
          </div>
        ))}
      </section>
    </div>
  );
}
