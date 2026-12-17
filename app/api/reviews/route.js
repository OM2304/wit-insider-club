import { submitReview } from "../../../lib/db";
import { reviewFields } from "../../../lib/collections";
import { readFields } from "../../../lib/validation";
import { errorResponse, readJson } from "../../../lib/api";

export async function POST(request) {
  try {
    const review = readFields(reviewFields, await readJson(request));
    await submitReview(review);
    return Response.json({ status: "pending" }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
