import { scan } from "../src/search.mjs";
import { writeFile } from "node:fs/promises";
const result = await scan();
console.log(result.scan);
await writeFile("jobs.json", JSON.stringify(result));
