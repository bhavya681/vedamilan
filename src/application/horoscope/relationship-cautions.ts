/**
 * Relationship discernment prompts from a natal chart.
 *
 * These are reflective signals, not diagnoses. A horoscope cannot establish
 * abuse, cheating, manipulation, or a person's character. Observable behavior,
 * consent, safety, and clear communication always outrank chart symbolism.
 */

export type RelationshipCautionLevel = "notice" | "important";

export type RelationshipCaution = {
  id: string;
  level: RelationshipCautionLevel;
  title: string;
  message: string;
  chartBasis: string;
  practicalStep: string;
};

export type RelationshipCautionRead = {
  cautions: RelationshipCaution[];
  safetyNote: string;
};

type Planet = {
  planet: string;
  sign?: string | null;
  house: number;
};

const MALEFICS = new Set(["Mars", "Saturn", "Rahu", "Ketu", "Sun"]);
const NODES = new Set(["Rahu", "Ketu"]);

function aspectOffsets(planet: string): number[] {
  if (planet === "Mars") return [4, 7, 8];
  if (planet === "Jupiter") return [5, 7, 9];
  if (planet === "Saturn") return [3, 7, 10];
  if (NODES.has(planet)) return [5, 7, 9];
  return [7];
}

function influencesHouse(planet: Planet, targetHouse: number) {
  return (
    planet.house === targetHouse ||
    aspectOffsets(planet.planet).some(
      (offset) => ((planet.house + offset - 2) % 12) + 1 === targetHouse,
    )
  );
}

function inHouses(planet: Planet | undefined, houses: number[]) {
  return Boolean(planet && houses.includes(planet.house));
}

function conjunction(a: Planet | undefined, b: Planet | undefined) {
  return Boolean(a && b && a.house === b.house);
}

function makeCaution(
  id: string,
  level: RelationshipCautionLevel,
  title: string,
  message: string,
  chartBasis: string,
  practicalStep: string,
): RelationshipCaution {
  return { id, level, title, message, chartBasis, practicalStep };
}

export function buildRelationshipCautions(input: {
  planets: Planet[];
  seventhLord: string;
  maritalStatus?: string | null;
}): RelationshipCautionRead {
  const { planets, seventhLord } = input;
  const find = (planet: string) => planets.find((item) => item.planet === planet);
  const venus = find("Venus");
  const moon = find("Moon");
  const mercury = find("Mercury");
  const jupiter = find("Jupiter");
  const lord7 = find(seventhLord);
  const occupants7 = planets.filter((item) => item.house === 7);
  const cautions: RelationshipCaution[] = [];

  if (inHouses(lord7, [6, 8, 12])) {
    cautions.push(
      makeCaution(
        "seventh-lord-dusthana",
        "important",
        "Move slowly through high-stakes commitment",
        "The 7th-lord placement symbolically links partnership with themes such as conflict, vulnerability, shared burdens, or withdrawal. Treat this as a prompt for careful verification, not a verdict about the partner.",
        "7th lord " + seventhLord + " is placed in house " + lord7?.house + ".",
        "Discuss conflict repair, finances, privacy, and expectations before making an irreversible commitment.",
      ),
    );
  }

  const nodeTargets = [1, 5, 7, 9].filter((house) =>
    planets.some((planet) => NODES.has(planet.planet) && influencesHouse(planet, house)),
  );
  if (nodeTargets.length >= 2) {
    cautions.push(
      makeCaution(
        "node-clarity",
        "important",
        "Use a reality-check before idealising the bond",
        "Rahu/Ketu influence on identity, romance, partnership, or belief houses can coincide with strong projection, unusual circumstances, or periods of emotional uncertainty. It does not prove deception or infidelity.",
        "Rahu/Ketu influence was found around houses " + nodeTargets.join(", ") + ".",
        "Verify facts, timelines, finances, and mutual intentions with calm conversations and trusted people.",
      ),
    );
  }

  const maleficsIn7 = occupants7.filter((planet) => MALEFICS.has(planet.planet));
  if (maleficsIn7.length) {
    cautions.push(
      makeCaution(
        "seventh-house-intensity",
        "important",
        "Keep boundaries and safety visible",
        "Strong Mars, Saturn, Rahu, Ketu, or Sun emphasis in the 7th can symbolically describe intensity, delay, control themes, detachment, or ego friction. A chart cannot diagnose violence or abuse; real-world conduct is the only decisive evidence.",
        "7th-house occupants include " + maleficsIn7.map((planet) => planet.planet).join(", ") + ".",
        "Do not excuse threats, coercion, stalking, humiliation, or physical harm as a ‘yoga’. Prioritise safety and outside support immediately if any occurs.",
      ),
    );
  }

  const venusUnderPressure =
    inHouses(venus, [6, 8, 12]) ||
    planets.some(
      (planet) =>
        planet.planet !== "Venus" &&
        MALEFICS.has(planet.planet) &&
        conjunction(venus, planet),
    );
  if (venusUnderPressure) {
    cautions.push(
      makeCaution(
        "venus-boundaries",
        "notice",
        "Clarify affection, loyalty, and material expectations",
        "Venus under pressure can be used as a reflection prompt around attachment, pleasure, money, and relationship boundaries. It is not proof of cheating or poor character.",
        "Venus is in house " + (venus?.house ?? "—") + " and is linked with a challenging placement.",
        "Name your non-negotiables, keep financial expectations explicit, and look for consistent actions over promises.",
      ),
    );
  }

  const romanticCluster =
    Boolean(moon && venus && mercury) &&
    moon?.house === venus?.house &&
    venus?.house === mercury?.house;
  const nodeTouchesCluster =
    romanticCluster &&
    planets.some(
      (planet) => NODES.has(planet.planet) && influencesHouse(planet, venus!.house),
    );
  if (nodeTouchesCluster) {
    cautions.push(
      makeCaution(
        "transparency-check",
        "notice",
        "Choose transparency over assumptions",
        "A Moon–Venus–Mercury cluster touched by Rahu/Ketu can describe a vivid, persuasive, emotionally complex bond. Traditional texts may associate it with divided attention, but astrology cannot establish infidelity.",
        "Moon, Venus, and Mercury share house " + venus?.house + "; a node also influences that house.",
        "Have direct conversations about exclusivity and communication; do not investigate, accuse, or decide solely from a chart.",
      ),
    );
  }

  const jupiterSupport = Boolean(jupiter && [1, 2, 5, 7, 9, 10, 11].includes(jupiter.house));
  const jupiterUnderPressure =
    Boolean(jupiter) &&
    planets.some(
      (planet) =>
        planet.planet !== "Jupiter" &&
        MALEFICS.has(planet.planet) &&
        conjunction(jupiter, planet),
    );
  if ((cautions.length >= 2 || jupiterUnderPressure) && !jupiterSupport) {
    cautions.push(
      makeCaution(
        "values-check",
        "notice",
        "Check ethics and shared values in practice",
        "Jupiter is not providing a strong stabilising signal in this snapshot, so shared ethics and responsibility deserve deliberate attention. This is not a judgement of anyone’s morality.",
        jupiter
          ? "Jupiter is in house " +
            jupiter.house +
            (jupiterUnderPressure ? " and shares a house with a challenging planet." : ".")
          : "Jupiter placement is unavailable.",
        "Observe how each person handles truth, accountability, consent, money, and repair after disagreement.",
      ),
    );
  }

  const maritalStatus = String(input.maritalStatus || "").toUpperCase();
  const statusPrefix =
    maritalStatus === "MARRIED"
      ? "For an existing marriage, use these as reflection prompts rather than a prediction."
      : "Use these as prompts for discernment before commitment.";
  return {
    cautions,
    safetyNote:
      statusPrefix +
      " No chart can prove abuse, cheating, manipulation, or character. If behaviour is unsafe, seek trusted human or professional support; do not wait for astrological confirmation. Quiet Sadhana, journaling, and grounded counsel may support clarity, but they never replace safety planning.",
  };
}
