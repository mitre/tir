import { migrateBoundary } from "../../../server/utils/stigLibrary";
import { requireBoundaryLibraryEditor } from "../../../server/utils/boundaryLibraryAccess";

export default defineEventHandler(async (event) => {
  const { boundaryId, stigLibraryId, boundary, user } = await requireBoundaryLibraryEditor(event);
  const response = await migrateBoundary(boundaryId, stigLibraryId);
  logger.info({
    service: "Boundary",
    message: `User: ${user?.email} Edited Boundary STIG Baseline:"${boundary.name}" `,
  });
  return response;
});
