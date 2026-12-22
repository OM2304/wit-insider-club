import { revalidatePath } from "next/cache";
import { isAdmin } from "../../../../../lib/auth";
import { collections } from "../../../../../lib/collections";
import { listCollection, moveMember, removeRecord, saveRecord } from "../../../../../lib/db";
import { checkOrigin, errorResponse, readJson } from "../../../../../lib/api";
import { InputError, readFields } from "../../../../../lib/validation";

async function handle(request, context) {
  if (!(await isAdmin())) return Response.json(
    { error: "Unauthorized." },
    { status: 401, headers: { "Cache-Control": "no-store" } }
  );
  try {
    const { collection, item = [] } = await context.params;
    if (!Object.hasOwn(collections, collection) || item.length > 1) throw new InputError("Unknown collection or entry.", 404);
    const id = item.length ? Number(item[0]) : undefined;
    if (item.length && (!/^[1-9]\d*$/.test(item[0]) || !Number.isSafeInteger(id) || id > 2147483647)) {
      throw new InputError("Invalid entry ID.", 404);
    }
    const fields = collections[collection].fields;
    let result = { ok: true };
    if (request.method === "GET" && id === undefined) {
      return Response.json(await listCollection(collection), { headers: { "Cache-Control": "no-store" } });
    } else if (request.method === "POST" && id === undefined && collection !== "reviews") {
      result = await saveRecord(collection, readFields(fields, await readJson(request)));
    } else if (request.method === "PATCH" && id !== undefined) {
      const body = await readJson(request);
      if (collection === "members" && body && Object.hasOwn(body, "move")) {
        await moveMember(id, body.move);
      } else {
        result = await saveRecord(collection, readFields(fields, body, true), id);
      }
    } else if (request.method === "DELETE" && id !== undefined) {
      checkOrigin(request);
      await removeRecord(collection, id);
    } else {
      throw new InputError("This action is unavailable for this collection.", 405);
    }
    for (const path of ["/", "/archive", "/events", "/members", "/reviews", "/collab"]) {
      revalidatePath(path);
    }
    revalidatePath("/events/[slug]", "page");
    return Response.json(result, { status: request.method === "POST" ? 201 : 200 });
  } catch (error) {
    return errorResponse(error);
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
