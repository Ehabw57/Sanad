import { User } from "../models/User.js";
import { Notification } from "../models/Notification.js";
import { ELIGIBLE_DAYS } from "../utils/constants.js";
import { pushToUser } from "./push.service.js";
import { buildRequestEmail, sendEmail } from "./email.service.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function findEligibleDonors() {
  const threshold = new Date(Date.now() - ELIGIBLE_DAYS * 24 * 60 * 60 * 1000);
  return User.find({
    profileComplete: true,
    $or: [
      { lastDonationDate: null },
      { lastDonationDate: { $lte: threshold } },
    ],
  });
}

// تعمل في الخلفية ولا تُنتظر من المسار
export async function notifyDonors(request) {
  try {
    const donors = await findEligibleDonors();
    if (!donors.length) {
      console.log(`No eligible donors found for blood type ${request.bloodType}`);
      return;
    }

    await Notification.insertMany(
      donors.map((d) => ({ userId: d._id, requestId: request._id })),
    );

    const payload = {
      title: `مطلوب دم ${request.bloodType}`,
      body: `${request.hospitalName} — ${request.bagsCount} كيس`,
      url: `/requests/${request._id}`,
    };
    const mail = buildRequestEmail(request);

    for (const donor of donors) {
      await pushToUser(donor, payload);
      try {
        await sendEmail(donor.email, mail);
      } catch (err) {
        console.error("email error", donor.email, err.message);
      }
      await sleep(300); // فاصل بسيط لتجنب حظر مزوّد SMTP
    }
  } catch (err) {
    console.error("notifyDonors failed", err);
  }
}
