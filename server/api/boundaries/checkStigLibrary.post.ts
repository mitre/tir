import { checkBoundary } from "../../../server/utils/stigLibrary";
import { requireBoundaryLibraryEditor } from "../../../server/utils/boundaryLibraryAccess";

export default defineEventHandler(async (event) => {
  const { boundaryId, stigLibraryId } = await requireBoundaryLibraryEditor(event);
  return checkBoundary(boundaryId, stigLibraryId);
});
