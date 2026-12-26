const plan = samplePlan();
routeMap(q(".map"), plan);
put(q(".mods"), plan.modules.map((m) => html`<div><h2 class="plate" style="--line:var(--l${m.m})">${m.title}</h2>${stops(m.lessons)}</div>`));
