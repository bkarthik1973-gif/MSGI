import {
  AlumniMatchResult,
  DomainTag,
  Opportunity,
  SmartMatchPreferences,
  UserProfile,
} from '../types';
import { departmentsMatch } from './alumniFilter';

export function computeAlumniMatches(
  alumniList: UserProfile[],
  prefs: SmartMatchPreferences,
  studentDepartment?: string
): AlumniMatchResult[] {
  const goalTokens = (prefs.careerGoal || '')
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter((t) => t.length > 2);

  const desiredSkillsLower = prefs.skillsToLearn.map((s) => s.toLowerCase());
  const desiredRolesLower = prefs.desiredRoles.map((r) => r.toLowerCase());
  const preferredIndustriesLower = prefs.preferredIndustries.map((i) => i.toLowerCase());
  const preferredLocationsLower = prefs.preferredLocations.map((l) => l.toLowerCase());

  const results: AlumniMatchResult[] = alumniList
    .filter((u) => u.role === 'alumni')
    .map((alumni) => {
      let score = 42; // baseline institutional affinity

      const alumniSkillsLower = alumni.skills.map((s) => s.toLowerCase());
      const matchedSkills: string[] = [];
      alumni.skills.forEach((skill, idx) => {
        const sl = alumniSkillsLower[idx];
        if (
          desiredSkillsLower.some((ds) => sl.includes(ds) || ds.includes(sl)) ||
          goalTokens.some((gt) => sl.includes(gt))
        ) {
          matchedSkills.push(skill);
        }
      });

      const matchedDomains: DomainTag[] = alumni.careerInterests.filter((d) =>
        prefs.interestedDomains.includes(d)
      );

      // Weighted scoring
      score += Math.min(matchedDomains.length * 14, 28);
      score += Math.min(matchedSkills.length * 9, 22);

      const roleText = `${alumni.jobRole || ''} ${alumni.headline}`.toLowerCase();
      const roleHit = desiredRolesLower.find(
        (r) => roleText.includes(r) || r.split(' ').some((w) => w.length > 3 && roleText.includes(w))
      );
      if (roleHit) score += 10;

      const industryHit = preferredIndustriesLower.find((ind) =>
        (alumni.industry || '').toLowerCase().includes(ind)
      );
      if (industryHit) score += 6;

      const locText = `${alumni.city || ''} ${alumni.country || ''}`.toLowerCase();
      const locHit = preferredLocationsLower.find((l) => locText.includes(l));
      if (locHit) score += 5;

      if (studentDepartment && departmentsMatch(alumni.department, studentDepartment)) {
        score += 4;
      }

      if (alumni.isMentor) {
        score += 3;
      }

      const clampedScore = Math.min(Math.max(Math.round(score), 48), 98);

      // Build human-readable AI Match explanation
      const domainPhrase =
        matchedDomains.length > 0
          ? matchedDomains[0]
          : prefs.interestedDomains[0] || alumni.careerInterests[0] || 'your focus area';

      const skillPhrase =
        matchedSkills.length > 0
          ? matchedSkills.slice(0, 3).join(', ')
          : alumni.skills.slice(0, 2).join(' and ');

      const rolePhrase = alumni.jobRole || 'Senior Professional';
      const companyPhrase = alumni.company ? ` at ${alumni.company}` : '';

      let explanation = `Recommended because you are interested in ${domainPhrase} and ${alumni.fullName.split(' ')[0]} works as ${rolePhrase}${companyPhrase} with experience in ${skillPhrase}.`;

      if (locHit && alumni.city) {
        explanation += ` Based in your preferred hub (${alumni.city}).`;
      } else if (studentDepartment && departmentsMatch(alumni.department, studentDepartment)) {
        explanation += ` Fellow ${alumni.department} alumnus (Batch ${alumni.batchYear}).`;
      }

      return {
        alumni,
        score: clampedScore,
        explanation,
        matchedSkills: matchedSkills.length > 0 ? matchedSkills : alumni.skills.slice(0, 2),
        matchedDomains,
      };
    });

  return results.sort((a, b) => b.score - a.score);
}

export function computeRelevantOpportunities(
  opportunities: Opportunity[],
  user: UserProfile | null
): Array<{ opportunity: Opportunity; relevanceScore: number; matchedSkills: string[] }> {
  if (!user) {
    return opportunities.map((o) => ({ opportunity: o, relevanceScore: 70, matchedSkills: [] }));
  }

  const userSkills = new Set([
    ...user.skills.map((s) => s.toLowerCase()),
    ...(user.skillsToLearn || []).map((s) => s.toLowerCase()),
  ]);

  return opportunities
    .map((opp) => {
      const matchedSkills = opp.requiredSkills.filter((req) =>
        Array.from(userSkills).some(
          (us) => req.toLowerCase().includes(us) || us.includes(req.toLowerCase())
        )
      );
      let score = 50 + matchedSkills.length * 14;
      if (user.careerInterests.includes(opp.domain)) score += 18;
      return {
        opportunity: opp,
        relevanceScore: Math.min(99, score),
        matchedSkills,
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
}
