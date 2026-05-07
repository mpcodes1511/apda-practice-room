// GET /api/motions  →  curated motion library, 30 motions across prefixes.

import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Motion = {
  motion: string;
  prefix: "THBT" | "THW" | "THWA" | "THS" | "THO" | "THR" | "THP";
  family: "policy" | "value" | "ir" | "society" | "history" | "ethics";
};

const MOTIONS: Motion[] = [
  // THBT — value
  { motion: "THBT cosmopolitanism is a more defensible moral framework than nationalism.", prefix: "THBT", family: "value" },
  { motion: "THBT science journalism does more harm than good.", prefix: "THBT", family: "society" },
  { motion: "THBT the modern environmental movement should embrace nuclear power.", prefix: "THBT", family: "policy" },
  { motion: "THBT 'effective altruism' has done more harm than good.", prefix: "THBT", family: "ethics" },
  { motion: "THBT meritocracy is a myth that legitimizes inequality.", prefix: "THBT", family: "society" },

  // THW — policy
  { motion: "THW abolish the World Bank.", prefix: "THW", family: "ir" },
  { motion: "THW make voting in national elections compulsory.", prefix: "THW", family: "policy" },
  { motion: "THW require platforms to verify users' real identities before posting.", prefix: "THW", family: "policy" },
  { motion: "THW ban political donations from corporations.", prefix: "THW", family: "policy" },
  { motion: "THW abolish the Senate.", prefix: "THW", family: "policy" },
  { motion: "THW prefer a world without celebrity.", prefix: "THW", family: "society" },
  { motion: "THW end legacy admissions at all universities.", prefix: "THW", family: "policy" },

  // THW [actor]
  { motion: "THW, as the European Union, condition all trade agreements on labor rights enforcement.", prefix: "THWA", family: "ir" },
  { motion: "THW, as a public university, eliminate all tenure protections.", prefix: "THWA", family: "policy" },
  { motion: "THW, as a major news organization, refuse to cover suicides.", prefix: "THWA", family: "ethics" },

  // THS / THO — society
  { motion: "THS the rise of strong AI personal assistants.", prefix: "THS", family: "society" },
  { motion: "THS the trend of governments using sovereign wealth funds to invest in domestic industry.", prefix: "THS", family: "policy" },
  { motion: "THO the use of restorative justice as the primary criminal-justice paradigm.", prefix: "THO", family: "ethics" },
  { motion: "THS direct cash transfers as the dominant form of foreign aid.", prefix: "THS", family: "ir" },

  // THR — regret / time-space
  { motion: "THR the New Deal's emphasis on relief over reform.", prefix: "THR", family: "history" },
  { motion: "THR (as the Catholic Church in 1517) the decision to excommunicate Martin Luther.", prefix: "THR", family: "history" },
  { motion: "THR the post-WWII decision to reconstruct rather than dismantle Germany.", prefix: "THR", family: "history" },
  { motion: "THR the decision of Chinese leadership to terminate the Treasure Fleet voyages.", prefix: "THR", family: "history" },
  { motion: "THR (as the Carter administration) the choice not to pursue a military rescue earlier in the Iran hostage crisis.", prefix: "THR", family: "history" },

  // THP — preference
  { motion: "THP a world where consciousness is digitally preserved after death.", prefix: "THP", family: "value" },
  { motion: "THP a world where political leaders are selected by lottery.", prefix: "THP", family: "value" },
  { motion: "THP a world where the existence of God is conclusively proven.", prefix: "THP", family: "value" },

  // Counter-cased flavor
  { motion: "THW substantially increase taxes on capital gains.", prefix: "THW", family: "policy" },
  { motion: "THW require all major social platforms to be interoperable.", prefix: "THW", family: "policy" },
  { motion: "THW prohibit the use of facial recognition by law enforcement.", prefix: "THW", family: "policy" },
];

export async function GET() {
  return NextResponse.json({ motions: MOTIONS });
}
