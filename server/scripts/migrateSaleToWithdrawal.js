// מיגרציה חד-פעמית: משנה את סוג התנועה "sale" ל-"withdrawal" בכל תנועות המלאי הקיימות
// הרצה: node scripts/migrateSaleToWithdrawal.js          (ספירה בלבד, בלי שינוי)
//        node scripts/migrateSaleToWithdrawal.js --apply   (מבצע את השינוי)
require("dotenv").config();
const mongoose = require("mongoose");

async function run() {
  const apply = process.argv.includes("--apply");

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  const collection = mongoose.connection.collection("stockmovements");

  const count = await collection.countDocuments({ type: "sale" });
  console.log(`נמצאו ${count} תנועות מסוג "sale"`);

  if (apply && count > 0) {
    const result = await collection.updateMany({ type: "sale" }, { $set: { type: "withdrawal" } });
    console.log(`עודכנו ${result.modifiedCount} תנועות ל-"withdrawal"`);
  } else if (!apply) {
    console.log("הרצה יבשה - לא בוצע שינוי. להפעלה אמיתית הוסף --apply");
  }

  await mongoose.disconnect();
}

run().catch((error) => {
  console.error("המיגרציה נכשלה:", error.message);
  process.exit(1);
});
