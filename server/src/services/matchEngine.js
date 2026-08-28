const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'you', 'are',
  'our', 'will', 'have', 'has', 'been', 'not', 'but', 'all', 'any', 'can',
  'job', 'role', 'work', 'team', 'plus', 'etc', 'who', 'what', 'when',
]);

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9+#.\s-]/g, '');
}

function tokenize(text) {
  return [
    ...new Set(
      normalize(text)
        .split(/[\s,/|;]+/)
        .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
    ),
  ];
}

function skillMatches(required, candidateSkills, resumeTokens) {
  const requiredNorm = normalize(required);
  if (!requiredNorm) return false;
  return candidateSkills.some((skill) => {
    const s = normalize(skill);
    return s === requiredNorm || s.includes(requiredNorm) || requiredNorm.includes(s);
  }) || resumeTokens.some((token) => token === requiredNorm || requiredNorm.includes(token) || token.includes(requiredNorm));
}

export function computeMatch(seeker, job) {
  const seekerSkills = (seeker.skills || []).map(normalize).filter(Boolean);
  const resumeTokens = tokenize(seeker.resumeText || '');
  const required = (job.requiredSkills || []).map(normalize).filter(Boolean);

  const matchedSkills = (job.requiredSkills || []).filter((skill) =>
    skillMatches(skill, seekerSkills, resumeTokens)
  );

  const skillScore = required.length
    ? (matchedSkills.length / required.length) * 100
    : 50;

  const experience = Number(seeker.experienceYears) || 0;
  const minExperience = Number(job.minExperience) || 0;
  let experienceScore = 100;
  if (minExperience > 0) {
    experienceScore = Math.min(100, (experience / minExperience) * 100);
  }

  let locationScore = 50;
  if (job.type === 'remote') {
    locationScore = 100;
  } else if (seeker.location && job.location) {
    const seekerLoc = normalize(seeker.location);
    const jobLoc = normalize(job.location);
    locationScore =
      seekerLoc.includes(jobLoc) || jobLoc.includes(seekerLoc) ? 100 : 30;
  }

  const jobTokens = tokenize(`${job.title || ''} ${job.description || ''}`);
  const overlap = jobTokens.filter(
    (token) => resumeTokens.includes(token) || seekerSkills.includes(token)
  );
  const keywordScore = jobTokens.length
    ? Math.min(100, (overlap.length / Math.min(jobTokens.length, 50)) * 200)
    : 50;

  const matchScore = Math.round(
    Math.min(
      100,
      skillScore * 0.6 + experienceScore * 0.2 + locationScore * 0.1 + keywordScore * 0.1
    )
  );

  return {
    matchScore,
    matchedSkills: [...new Set(matchedSkills)],
  };
}

export async function extractPdfText(filePath) {
  try {
    const { createRequire } = await import('module');
    const { readFileSync } = await import('fs');
    const require = createRequire(import.meta.url);
    const pdfParse = require('pdf-parse');
    const result = await pdfParse(readFileSync(filePath));
    return result.text || '';
  } catch {
    return '';
  }
}
