const plan = samplePlan(), around = plan.lessons.slice(8, 12);
routeMap(q(".map"), plan);
put(q("#faq"), faqs(FAQ.slice(0, 4)));
put(q("#mini"), stops(plan.modules[1].lessons));
q("#art").innerHTML = LESSON_ART;
put(q(".week"), around.map((l) => html`<div class="${l.state}">${shortDate(l.date, { weekday: "long" })}<strong>${l.date.getDate()}</strong>${l.title}</div>`));
