/**
 * Cursor-based pagination utility.
 *
 * Cursors are base64-encoded for URL safety. Supports sorting by `_id`
 * or `createdAt` (default: `createdAt`).
 */

/**
 * Decode a cursor string into a MongoDB filter condition.
 *
 * @param {string|null} cursor  - base64-encoded cursor from the client
 * @param {string}      sortField - `_id` or `createdAt` (default `createdAt`)
 * @returns {Object} A MongoDB filter fragment (e.g. `{ createdAt: { $lt: <date> } }`)
 *                   or an empty object if no cursor is provided.
 */
export const buildCursorQuery = (cursor, sortField = "createdAt") => {
  if (!cursor) return {};

  try {
    const decoded = Buffer.from(cursor, "base64").toString("utf-8");
    const value = sortField === "_id" ? decoded : new Date(decoded);

    // We assume descending sort (most recent first), so "next page"
    // means values *less than* the cursor.
    return { [sortField]: { $lt: value } };
  } catch {
    // Invalid cursor — treat as no cursor (start from beginning).
    return {};
  }
};

/**
 * Build the pagination envelope for a response.
 *
 * @param {Array}  items     - The documents returned from the query
 * @param {string} sortField - The field used for cursor (`_id` or `createdAt`)
 * @param {number} limit     - The requested page size
 * @returns {{ data: Array, nextCursor: string|null, hasMore: boolean }}
 */
export const buildCursorResponse = (items, sortField = "createdAt", limit) => {
  const hasMore = items.length === limit;

  let nextCursor = null;

  if (hasMore && items.length > 0) {
    const lastItem = items[items.length - 1];
    const cursorValue =
      sortField === "_id"
        ? String(lastItem._id)
        : lastItem[sortField] instanceof Date
          ? lastItem[sortField].toISOString()
          : String(lastItem[sortField]);

    nextCursor = Buffer.from(cursorValue, "utf-8").toString("base64");
  }

  return {
    data: items,
    nextCursor,
    hasMore,
  };
};
