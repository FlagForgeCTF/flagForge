// MONGO_URL=unused npx tsx lib/paths.check.ts  (never connects to a database)
import assert from "node:assert";
import { parsePathInput } from "@/lib/paths";
import PathModel from "@/models/pathSchema";
import QuestionModel from "@/models/qustionsSchema";

// Pretend every challenge exists
QuestionModel.countDocuments = ((q: any) => Promise.resolve(q._id.$in.length)) as any;

const id = "677bebf19644bd068fd19fec";
const base = { title: "Linux basics", description: "Find your way around a terminal.", difficulty: "Easy", challenges: [] as string[] };
const lesson = { title: " Files ", body: "  indented\n\n### ls" };

async function main() {
  const lessons = await parsePathInput({ ...base, sections: [{ ...lesson, extra: "dropped" }] });
  assert.deepEqual(lessons.data?.sections, [{ title: "Files", body: lesson.body }]);
  const doc = new PathModel({ ...lessons.data, slug: "linux-basics", createdBy: "test" });
  await doc.validate();
  assert.equal(doc.sections[0].body, lesson.body);

  const old = await parsePathInput({ ...base, challenges: [id] });
  assert.ok(old.data && !("sections" in old.data), "a request without lessons must not wipe them");
  assert.ok((await parsePathInput({ ...base, challenges: [id], sections: [lesson] })).data);
  assert.deepEqual((await parsePathInput({ ...base, challenges: [id], sections: [] })).data?.sections, []);

  const bad = [
    {},
    { sections: [] },
    { sections: "text" },
    { sections: [{ title: "", body: "x" }] },
    { sections: [{ title: "x", body: " " }] },
    { sections: [{ title: { $gt: "" }, body: "x" }] },
    { sections: [null] },
    { sections: [{ title: "x", body: "x".repeat(100_001) }] },
    { sections: Array(101).fill(lesson) },
    { challenges: [id, id] },
    { challenges: ["nope"] },
  ];
  for (const change of bad) assert.ok((await parsePathInput({ ...base, ...change })).error, JSON.stringify(change).slice(0, 80));
  console.log("ok");
}
main();
