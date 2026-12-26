const CHOICES = {
  level: [["new", "New to it"], ["some", "Some experience"], ["confident", "Confident"]],
  weeks: [2, 4, 8, 12].map((n) => [n, `${n} weeks`]),
  minutes_per_day: [15, 25, 45, 60].map((n) => [n, `${n} minutes`]),
  study_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => [i + 1, d]),
};
const before = wish.get()?.answers ?? { level: "new", weeks: 4, minutes_per_day: 25, study_days: [1, 2, 3, 4, 5, 6], start_date: TODAY };
const groups = ["level", "weeks", "minutes_per_day", "study_days"], form = q("form"), topic = q("#topic");
all("[data-g]").forEach((box, i) => put(box, CHOICES[groups[i]].map(([value, label]) => html`<label><input type="${groups[i] === "study_days" ? "checkbox" : "radio"}" name="${groups[i]}" value="${value}" ${[before[groups[i]]].flat().includes(value) ? raw("checked") : ""}><span>${label}</span></label>`)));
languages(q("select"), before.video_language);
topic.value = PARAMS.get("topic") ?? before.topic ?? "";
q("#start").min = TODAY; q("#start").value = before.start_date < TODAY ? TODAY : before.start_date;

const chosen = (name) => all(`[name=${name}]:checked`).map((x) => x.value);
const answers = () => ({
  topic: topic.value.trim(), level: chosen("level")[0], weeks: Number(chosen("weeks")[0]), minutes_per_day: Number(chosen("minutes_per_day")[0]),
  study_days: chosen("study_days").map(Number), start_date: q("#start").value, video_language: q("select").value,
});
function sum() {
  const { weeks, study_days } = answers(), end = dayOf(q("#start").value || TODAY); end.setDate(end.getDate() + weeks * 7 - 1);
  q(".sum p").textContent = study_days.length ? `${weeks * study_days.length} lessons over ${weeks} weeks. You finish around ${shortDate(end)}.` : "Pick at least one study day.";
  q(".sum .btn").disabled = !study_days.length;
}
form.addEventListener("change", sum); sum();
q(".eg").addEventListener("click", (e) => { if (e.target.matches("button")) topic.value = e.target.textContent; });
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!topic.value.trim()) { topic.value = ""; return topic.reportValidity(); }
  wish.set({ answers: answers(), request_key: crypto.randomUUID() });
  location.assign("building.html");
});
