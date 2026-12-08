/* eslint-disable camelcase */
import { Boundary_User, TirNotification, TirNotifications_User } from "../../../db/models";

async function sharesBoundaryWithEach(senderId: number, recipientIds: number[]) {
  const ownMemberships = await Boundary_User.findAll({
    where: { UserId: senderId },
    attributes: ["BoundaryId"],
  });
  const fellowMembers = await Boundary_User.findAll({
    where: { BoundaryId: ownMemberships.map((membership) => membership.BoundaryId) },
    attributes: ["UserId"],
  });
  const reachable = new Set([senderId, ...fellowMembers.map((member) => member.UserId)]);
  return recipientIds.every((id) => reachable.has(id));
}

export default defineEventHandler(async (event) => {
  const { user } = await userCheck(event);

  const { BoundaryUsers, message, dueDate, daysLeft, NotificationCategoryId } =
    (await readBody(event)) ?? {};
  if (!Array.isArray(BoundaryUsers) || BoundaryUsers.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "BoundaryUsers must be a list with at least one recipient.",
    });
  }

  const recipientIds = BoundaryUsers.map((recipient) => Number(recipient?.UserId));
  if (!(await sharesBoundaryWithEach(user.id, recipientIds))) {
    throw createError({
      statusCode: 403,
      statusMessage: "Alert recipients must share a boundary with the sender.",
    });
  }

  try {
    const newNotification = await TirNotification.create({
      message,
      dueDate,
      daysLeft,
      NotificationCategoryId,
    });

    for (const recipientId of recipientIds) {
      await newNotification.addUser(recipientId);
      const userNotification = await TirNotifications_User.findOne({
        where: { UserId: recipientId, TirNotificationId: newNotification.id },
      });
      userNotification?.setDataValue("read", false);
      userNotification?.save();
    }

    return { success: true };
  } catch (err) {
    return { success: err };
  }
});
