import { cookies } from "next/headers";
import AgeQuestion from "./AgeQuestion";

export default async function AgeGate() {
  const ageConfirmed = (await cookies()).get("age_ok")?.value === "1";

  return ageConfirmed ? null : <AgeQuestion />;
}
