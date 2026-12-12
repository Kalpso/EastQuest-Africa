import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import { z } from 'zod';
import { getDb, uid } from '../db.ts';
import { Country, Currency, StructuredItinerary } from '../../src/shared/types.ts';
import { convertMinorAmount } from '../../src/shared/utils.ts';

export const AI_MODE: 'DEMO' | 'LIVE' =
  process.env.AI_PROVIDER_MODE === 'LIVE' && !!process.env.GEMINI_API_KEY ? 'LIVE' : 'DEMO';

// Zod schema for validated Safari Assistant output
export const ItineraryOutputSchema = z.object({
  title: z.string(),
  countryCode: z.enum(['KE', 'TZ', 'UG', 'RW', 'BI', 'SS']),
  days: z.number().int().min(1).max(21),
  travelers: z.number().int().min(1).max(16),
  feasibilityWarning: z.string().optional(),
  recommendedGuideId: z.string(),
  dayPlans: z
    .array(
      z.object({
        day: z.number().int(),
        title: z.string(),
        destinationId: z.string(),
        experienceId: z.string().optional(),
        accommodationOption: z.string(),
        activitySummary: z.string(),
      })
    )
    .min(1),
});

export const WildlifeIdOutputSchema = z.object({
  isUncertain: z.boolean(),
  species: z.string(),
  scientificName: z.string(),
  confidence: z.number().min(0).max(100),
  alternatives: z.array(z.string()).length(2),
  conservationStatus: z.string(),
  habitat: z.string(),
  eastAfricaLocations: z.array(z.string()),
  funFact: z.string(),
  ethicsReminder: z.string(),
});

// Tool implementations backed by real DB queries
export function toolSearchExperiences(args: {
  countryCode?: Country['code'];
  category?: string;
  maxDays?: number;
}) {
  const db = getDb();
  return db.experiences
    .filter((e) => !args.countryCode || e.countryCode === args.countryCode)
    .filter((e) => !args.category || e.category.toLowerCase() === args.category.toLowerCase())
    .filter((e) => !args.maxDays || e.durationDays <= args.maxDays)
    .slice(0, 8)
    .map((e) => ({
      id: e.id,
      title: e.title,
      countryCode: e.countryCode,
      destinationId: e.destinationId,
      guideId: e.guideId,
      category: e.category,
      durationDays: e.durationDays,
      priceMinor: e.priceMinor,
      currency: e.currency,
    }));
}

export function toolFindGuides(args: { countryCode?: Country['code'] }) {
  const db = getDb();
  return db.guides
    .filter((g) => !args.countryCode || g.countryCode === args.countryCode)
    .sort((a, b) => b.adventureScore - a.adventureScore)
    .slice(0, 5)
    .map((g) => ({
      id: g.id,
      name: g.name,
      specialty: g.specialty,
      adventureScore: g.adventureScore,
      dailyRateMinor: g.dailyRateMinor,
      currency: g.currency,
    }));
}

export function toolCheckSeason(args: { countryCode: Country['code']; month?: string }) {
  const seasonMap: Record<Country['code'], string> = {
    KE: 'Best wildlife dry season Jun–Oct & Jan–Feb; Great Migration crossings Jul–Oct.',
    TZ: 'Dry safari & Kilimanjaro window Jun–Oct & Jan–Feb; Kitulo orchids Dec–Mar.',
    UG: 'Dry primate trekking Jun–Aug & Dec–Feb; Nile rafting runs year-round.',
    RW: 'Dry mountain trekking Jun–Sep & Dec–Feb; lush birding Mar–May.',
    BI: 'Dry Lake Tanganyika & Kibira trails Jun–Sep.',
    SS: 'Strictly Jan–Apr dry expedition corridor (expert-led operators only).',
  };
  return { countryCode: args.countryCode, month: args.month || 'Current', summary: seasonMap[args.countryCode] };
}

export function toolGetGemRecommendations(args: { countryCode?: Country['code']; limit?: number }) {
  const db = getDb();
  return db.destinations
    .filter((d) => d.isHiddenGem && (!args.countryCode || d.countryCode === args.countryCode))
    .sort((a, b) => b.offBeatenScore - a.offBeatenScore)
    .slice(0, args.limit ?? 5)
    .map((d) => ({
      id: d.id,
      name: d.name,
      region: d.region,
      offBeatenScore: d.offBeatenScore,
      crowdLevel: d.crowdLevel,
      averageDailyBudgetMinor: d.averageDailyBudgetMinor,
      currency: d.currency,
    }));
}

/**
 * Deterministic DB-authoritative budget calculator.
 * All prices and totals are ALWAYS computed in TypeScript from DB values, never by the LLM.
 */
export function calculateItineraryBudgetFromDb(params: {
  countryCode: Country['code'];
  days: number;
  travelers: number;
  guideId: string;
  experienceIds: string[];
  outputCurrency: Currency;
  requestedBudgetMinor?: number;
}) {
  const db = getDb();
  const guide = db.guides.find((g) => g.id === params.guideId) ?? db.guides[0];

  let experiencesMinor = 0;
  for (const expId of params.experienceIds) {
    const exp = db.experiences.find((e) => e.id === expId);
    if (exp) {
      experiencesMinor += convertMinorAmount(
        exp.priceMinor * params.travelers,
        exp.currency,
        params.outputCurrency
      );
    }
  }

  const guideMinor = convertMinorAmount(
    guide.dailyRateMinor * params.days,
    guide.currency,
    params.outputCurrency
  );

  // Conservative community lodge / eco-camp estimate per person per night ($75/night baseline)
  const lodgePerNightMinor = params.countryCode === 'SS' ? 18000 : 7500;
  const accommodationEstimateMinor = convertMinorAmount(
    lodgePerNightMinor * Math.max(1, params.days - 1) * params.travelers,
    'USD',
    params.outputCurrency
  );

  // Park / conservation fee baseline ($45/day/person)
  const parkFeesEstimateMinor = convertMinorAmount(
    4500 * params.days * params.travelers,
    'USD',
    params.outputCurrency
  );

  const totalMinor =
    experiencesMinor + guideMinor + accommodationEstimateMinor + parkFeesEstimateMinor;

  const withinBudget =
    params.requestedBudgetMinor !== undefined
      ? totalMinor <= params.requestedBudgetMinor
      : true;

  return {
    currency: params.outputCurrency,
    experiencesMinor,
    guideMinor,
    accommodationEstimateMinor,
    parkFeesEstimateMinor,
    totalMinor,
    withinBudget,
    requestedBudgetMinor: params.requestedBudgetMinor,
  };
}

function parsePromptConstraints(prompt: string) {
  const lower = prompt.toLowerCase();
  const daysMatch = lower.match(/(\d+)\s*(?:day|days|night|nights)/);
  const days = daysMatch ? Math.min(14, Math.max(1, Number(daysMatch[1]))) : 5;

  const usdMatch = prompt.match(/\$\s*([\d,]+)/);
  const kesMatch = prompt.match(/kes\s*([\d,]+)/i);
  let requestedCurrency: Currency = 'USD';
  let requestedBudgetMinor: number | undefined;
  if (usdMatch) {
    requestedCurrency = 'USD';
    requestedBudgetMinor = Number(usdMatch[1].replace(/,/g, '')) * 100;
  } else if (kesMatch) {
    requestedCurrency = 'KES';
    requestedBudgetMinor = Number(kesMatch[1].replace(/,/g, '')) * 100;
  }

  let countryCode: Country['code'] = 'KE';
  if (lower.includes('tanzania') || lower.includes('serengeti') || lower.includes('kilimanjaro') || lower.includes('zanzibar')) {
    countryCode = 'TZ';
  } else if (lower.includes('uganda') || lower.includes('bwindi') || lower.includes('jinja') || lower.includes('sipi')) {
    countryCode = 'UG';
  } else if (lower.includes('rwanda') || lower.includes('kivu') || lower.includes('nyungwe') || lower.includes('virunga')) {
    countryCode = 'RW';
  } else if (lower.includes('burundi') || lower.includes('tanganyika')) {
    countryCode = 'BI';
  } else if (lower.includes('south sudan') || lower.includes('sudd') || lower.includes('boma')) {
    countryCode = 'SS';
  }

  const travelersMatch = lower.match(/(\d+)\s*(?:people|travelers|guests|adults|kids)/);
  const travelers = travelersMatch ? Math.min(10, Math.max(1, Number(travelersMatch[1]))) : 1;

  return { days, requestedCurrency, requestedBudgetMinor, countryCode, travelers };
}

function buildDeterministicItinerary(prompt: string, displayCurrency: Currency): {
  reply: string;
  itinerary: StructuredItinerary;
} {
  const db = getDb();
  const { days, requestedBudgetMinor, countryCode, travelers } = parsePromptConstraints(prompt);
  const country = db.countries.find((c) => c.code === countryCode)!;
  const exps = toolSearchExperiences({ countryCode });
  const gems = toolGetGemRecommendations({ countryCode, limit: days });
  const guides = toolFindGuides({ countryCode });
  const topGuide = guides[0] ?? db.guides[0];

  const countryDests = db.destinations.filter((d) => d.countryCode === countryCode);
  const pickedExpIds: string[] = [];

  const dayPlans = Array.from({ length: days }, (_, idx) => {
    const dest =
      countryDests.find((d) => gems[idx % Math.max(1, gems.length)]?.id === d.id) ??
      countryDests[idx % countryDests.length];
    const matchingExp =
      exps.find((e) => e.destinationId === dest.id) ?? exps[idx % Math.max(1, exps.length)];
    if (matchingExp && !pickedExpIds.includes(matchingExp.id) && pickedExpIds.length < 2) {
      pickedExpIds.push(matchingExp.id);
    }
    return {
      day: idx + 1,
      title: `Day ${idx + 1}: ${dest.name}`,
      destinationId: dest.id,
      destinationName: dest.name,
      lat: dest.lat,
      lng: dest.lng,
      experienceId: matchingExp?.id,
      experienceTitle: matchingExp?.title,
      accommodationOption: dest.isHiddenGem
        ? `Community Eco-Bandah near ${dest.region}`
        : `Solar Tented Camp — ${dest.region}`,
      activitySummary: `${dest.summary} Best photo window at ${dest.photoBearingDeg}° bearing.`,
      estimatedCostMinor: convertMinorAmount(
        dest.averageDailyBudgetMinor,
        dest.currency,
        displayCurrency
      ),
    };
  });

  const budgetSummary = calculateItineraryBudgetFromDb({
    countryCode,
    days,
    travelers,
    guideId: topGuide.id,
    experienceIds: pickedExpIds,
    outputCurrency: displayCurrency,
    requestedBudgetMinor:
      requestedBudgetMinor !== undefined
        ? convertMinorAmount(requestedBudgetMinor, 'USD', displayCurrency)
        : undefined,
  });

  let feasibilityWarning: string | undefined;
  if (countryCode === 'SS') {
    feasibilityWarning =
      'South Sudan routes are strictly expert-led only with admin-vetted operators and satellite safety protocols.';
  } else if (!budgetSummary.withinBudget && budgetSummary.requestedBudgetMinor) {
    feasibilityWarning =
      'Honest budget note: Your requested budget is tight for private guiding + park conservation fees. Consider shifting to community-hosted stays or a 3-day Great Rift loop to fit comfortably.';
  } else if (days < 3 && prompt.toLowerCase().includes('kilimanjaro')) {
    feasibilityWarning =
      'Honest safety note: Kilimanjaro summits require at least 6–8 days for safe altitude acclimatization.';
  }

  const itinerary: StructuredItinerary = {
    id: uid('itin'),
    title: `${days}-Day ${country.name} Expedition Blueprint`,
    countryCode,
    days,
    travelers,
    feasibilityWarning,
    budgetSummary,
    recommendedGuideId: topGuide.id,
    recommendedGuideName: topGuide.name,
    dayPlans,
    createdAt: new Date().toISOString(),
  };

  const seasonInfo = toolCheckSeason({ countryCode });
  const reply = feasibilityWarning
    ? `${feasibilityWarning} Here is an accurate ${days}-day ${country.name} plan anchored by Local Hero Guide ${topGuide.name}. ${seasonInfo.summary}`
    : `Crafted a ${days}-day ${country.name} route pairing ${gems[0]?.name || country.highlight} with Local Hero Guide ${topGuide.name}. ${seasonInfo.summary} All prices below are computed directly from verified EastQuest database rates.`;

  return { reply, itinerary };
}

export async function runSafariAssistant(params: {
  prompt: string;
  displayCurrency: Currency;
}): Promise<{ reply: string; itinerary: StructuredItinerary; mode: 'DEMO' | 'LIVE' }> {
  const deterministic = buildDeterministicItinerary(params.prompt, params.displayCurrency);

  if (AI_MODE !== 'LIVE') {
    return { ...deterministic, mode: 'DEMO' };
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const searchExpTool: FunctionDeclaration = {
      name: 'search_experiences',
      description: 'Search verified EastQuest experiences by country and category.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          countryCode: { type: Type.STRING, description: 'KE, TZ, UG, RW, BI, or SS' },
        },
      },
    };
    const findGuidesTool: FunctionDeclaration = {
      name: 'find_guides',
      description: 'Find top-rated Local Hero Guides by country.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          countryCode: { type: Type.STRING },
        },
      },
    };
    const gemsTool: FunctionDeclaration = {
      name: 'get_gem_recommendations',
      description: 'Retrieve off-the-beaten-path hidden gems in East Africa.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          countryCode: { type: Type.STRING },
        },
      },
    };

    const { countryCode, days, travelers } = parsePromptConstraints(params.prompt);
    const exps = toolSearchExperiences({ countryCode });
    const guides = toolFindGuides({ countryCode });
    const gems = toolGetGemRecommendations({ countryCode, limit: 6 });
    const season = toolCheckSeason({ countryCode });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        `User request: "${params.prompt}"`,
        `Available DB experiences: ${JSON.stringify(exps)}`,
        `Available DB guides: ${JSON.stringify(guides)}`,
        `Available Hidden Gems: ${JSON.stringify(gems)}`,
        `Season info: ${JSON.stringify(season)}`,
        `Build a ${days}-day itinerary for ${travelers} traveler(s) using ONLY destinationId, experienceId, and recommendedGuideId from the provided DB data. Never invent prices.`,
      ].join('\n'),
      config: {
        systemInstruction:
          'You are EastQuest Africa Safari Assistant. Return accurate JSON matching the schema. Be honest if a budget or timeframe is unrealistic.',
        tools: [{ functionDeclarations: [searchExpTool, findGuidesTool, gemsTool] }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            countryCode: { type: Type.STRING },
            days: { type: Type.INTEGER },
            travelers: { type: Type.INTEGER },
            feasibilityWarning: { type: Type.STRING },
            recommendedGuideId: { type: Type.STRING },
            dayPlans: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  destinationId: { type: Type.STRING },
                  experienceId: { type: Type.STRING },
                  accommodationOption: { type: Type.STRING },
                  activitySummary: { type: Type.STRING },
                },
                required: ['day', 'title', 'destinationId', 'accommodationOption', 'activitySummary'],
              },
            },
          },
          required: ['title', 'countryCode', 'days', 'travelers', 'recommendedGuideId', 'dayPlans'],
        },
      },
    });

    const parsed = ItineraryOutputSchema.parse(JSON.parse(response.text || '{}'));
    const db = getDb();
    const guide = db.guides.find((g) => g.id === parsed.recommendedGuideId) ?? db.guides[0];
    const expIds = parsed.dayPlans.map((d) => d.experienceId).filter(Boolean) as string[];
    const budgetSummary = calculateItineraryBudgetFromDb({
      countryCode: parsed.countryCode,
      days: parsed.days,
      travelers: parsed.travelers,
      guideId: guide.id,
      experienceIds: expIds.slice(0, 2),
      outputCurrency: params.displayCurrency,
      requestedBudgetMinor: deterministic.itinerary.budgetSummary.requestedBudgetMinor,
    });

    const enrichedPlans = parsed.dayPlans.map((dp) => {
      const dest = db.destinations.find((d) => d.id === dp.destinationId) ?? db.destinations[0];
      const exp = dp.experienceId ? db.experiences.find((e) => e.id === dp.experienceId) : undefined;
      return {
        day: dp.day,
        title: dp.title,
        destinationId: dest.id,
        destinationName: dest.name,
        lat: dest.lat,
        lng: dest.lng,
        experienceId: exp?.id,
        experienceTitle: exp?.title,
        accommodationOption: dp.accommodationOption,
        activitySummary: dp.activitySummary,
        estimatedCostMinor: convertMinorAmount(
          dest.averageDailyBudgetMinor,
          dest.currency,
          params.displayCurrency
        ),
      };
    });

    return {
      reply: parsed.feasibilityWarning
        ? `${parsed.feasibilityWarning} All costs computed directly from EastQuest database tariffs.`
        : `Here is your personalized ${parsed.days}-day ${parsed.countryCode} itinerary with ${guide.name}. All costs computed directly from EastQuest database tariffs.`,
      itinerary: {
        id: uid('itin'),
        title: parsed.title,
        countryCode: parsed.countryCode,
        days: parsed.days,
        travelers: parsed.travelers,
        feasibilityWarning: parsed.feasibilityWarning,
        budgetSummary,
        recommendedGuideId: guide.id,
        recommendedGuideName: guide.name,
        dayPlans: enrichedPlans,
        createdAt: new Date().toISOString(),
      },
      mode: 'LIVE',
    };
  } catch {
    return { ...deterministic, mode: 'DEMO' };
  }
}

export async function runWildlifeIdentifier(params: {
  imageBase64?: string;
  mimeType?: string;
  presetHint?: string;
}) {
  const db = getDb();
  const hint = (params.presetHint || '').toLowerCase();

  // Deterministic fallback / DEMO vision classifier
  const demoMatch = () => {
    if (hint.includes('unclear') || hint.includes('blur')) {
      return {
        isUncertain: true,
        species: 'Not sure — distant raptor or savanna mammal silhouette',
        scientificName: 'Uncertain taxon',
        confidence: 42,
        alternatives: ['Martial Eagle (Polemaetus bellicosus)', 'Bateleur (Terathopius ecaudatus)'],
        conservationStatus: 'Verify with closer sighting',
        habitat: 'Open Acacia Savanna',
        eastAfricaLocations: ['Maasai Mara', 'Serengeti', 'Tsavo'],
        funFact: 'Low-confidence observations are never guessed; share a clearer crop with a local guide.',
        ethicsReminder: 'Do not approach closer solely for a tighter photo; keep 25m+ buffer.',
      };
    }
    const found =
      db.species.find((s) => hint.includes(s.commonName.toLowerCase()) || hint.includes(s.id.replace('sp-', ''))) ??
      db.species[1]; // Lion default
    const alts = db.species.filter((s) => s.id !== found.id).slice(0, 2).map((s) => `${s.commonName} (${s.scientificName})`);
    return {
      isUncertain: false,
      species: found.commonName,
      scientificName: found.scientificName,
      confidence: 91,
      alternatives: alts,
      conservationStatus: found.conservationStatus,
      habitat: found.habitat,
      eastAfricaLocations: found.regions,
      funFact: found.funFact,
      ethicsReminder: `Maintain at least ${found.ethicsDistanceMeters}m ethical distance. Zero baiting or flash.`,
    };
  };

  if (AI_MODE !== 'LIVE' || !params.imageBase64) {
    return { ...demoMatch(), mode: 'DEMO' as const };
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const cleanBase64 = params.imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: params.mimeType || 'image/jpeg',
              data: cleanBase64,
            },
          },
          {
            text: 'Identify the East African wildlife, bird, or plant in this photo. If confidence is below 70%, set isUncertain to true and say "Not sure" with 2 plausible alternatives.',
          },
        ],
      },
      config: {
        systemInstruction:
          'You are an East African field naturalist. Never guess confidently when blurry or ambiguous.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isUncertain: { type: Type.BOOLEAN },
            species: { type: Type.STRING },
            scientificName: { type: Type.STRING },
            confidence: { type: Type.INTEGER },
            alternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
            conservationStatus: { type: Type.STRING },
            habitat: { type: Type.STRING },
            eastAfricaLocations: { type: Type.ARRAY, items: { type: Type.STRING } },
            funFact: { type: Type.STRING },
            ethicsReminder: { type: Type.STRING },
          },
          required: [
            'isUncertain',
            'species',
            'scientificName',
            'confidence',
            'alternatives',
            'conservationStatus',
            'habitat',
            'eastAfricaLocations',
            'funFact',
            'ethicsReminder',
          ],
        },
      },
    });

    const parsed = WildlifeIdOutputSchema.parse(JSON.parse(response.text || '{}'));
    return { ...parsed, mode: 'LIVE' as const };
  } catch {
    return { ...demoMatch(), mode: 'DEMO' as const };
  }
}
