// The sample plan on the public pages. It has the same shape as a plan from the backend.
const SAMPLE_MODULES = {
  "Reading data": ["What a database is", "Selecting columns", "Filtering rows", "Sorting and limiting", "Text and dates", "Practice: student records", "Review and module quiz"],
  "Combining tables": ["Primary and foreign keys", "Joining two tables", "Left joins and missing rows", "Joining three tables", "Practice: shop orders", "Subqueries", "Naming steps with WITH", "Review and module quiz"],
  "Summaries and reports": ["Counting and adding up", "Grouping rows", "Filtering groups", "Dates by month", "Ranking rows", "Running totals", "Practice: sales report", "Review and module quiz"],
  "Interview practice": ["Reading a question", "Common join questions", "Common grouping questions", "Timed practice, easy", "Timed practice, medium", "Explaining your answer", "Mock interview"],
};
function samplePlan() {
  const start = new Date(); start.setDate(start.getDate() - 8);
  const lessons = Object.entries(SAMPLE_MODULES).flatMap(([module_title, titles], i) => titles.map((title) => ({ title, module_title, module_position: i + 1, minutes: 25 })));
  lessons.forEach((l, i) => { const day = new Date(start); day.setDate(day.getDate() + i); Object.assign(l, { day_number: i + 1, study_date: isoDay(day), done_at: i < 8 ? isoDay(day) : null }); });
  return prepare({ status: "active", lessons });
}
