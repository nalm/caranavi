import { ANIMALS_DETAIL, GROUPS, type AnimalName, type GroupId } from '@/lib/data';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

export interface AnimalRank {
  animal: string;
  count: number;
}

export interface GroupRank {
  id: GroupId;
  nameKo: string;
  nameEn: string;
  emoji: string;
  count: number;
  percent: number;
}

export interface RecentEntry {
  nickname: string;
  animal: string;
  personality: string;
  nature: string;
  created_at: string;
}

export interface StatsData {
  configured: boolean;
  total: number;
  animalRanking: AnimalRank[];
  groupDistribution: GroupRank[];
  recent: RecentEntry[];
}

export async function fetchStatsData(): Promise<StatsData | null> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      total: 0,
      animalRanking: [],
      groupDistribution: [],
      recent: [],
    };
  }

  try {
    const sb = getSupabase();
    const [animalRes, recentRes, totalRes] = await Promise.all([
      sb.from('readings').select('animal').order('created_at', { ascending: false }),
      sb
        .from('readings')
        .select('nickname, animal, personality, nature, created_at')
        .order('created_at', { ascending: false })
        .limit(20),
      sb.from('readings').select('id', { count: 'exact', head: true }),
    ]);

    if (animalRes.error || recentRes.error) {
      return null;
    }

    const animalCount: Record<string, number> = {};
    const groupCount: Record<GroupId, number> = { moon: 0, earth: 0, sun: 0 };

    for (const row of animalRes.data) {
      animalCount[row.animal] = (animalCount[row.animal] ?? 0) + 1;
      const detail = ANIMALS_DETAIL[row.animal as AnimalName];
      if (detail) {
        groupCount[detail.group] += 1;
      }
    }

    const animalRanking = Object.entries(animalCount)
      .sort((a, b) => b[1] - a[1])
      .map(([animal, count]) => ({ animal, count }));

    const totalForGroups = Math.max(1, groupCount.moon + groupCount.earth + groupCount.sun);
    const groupDistribution: GroupRank[] = (['moon', 'earth', 'sun'] as GroupId[]).map((id) => ({
      id,
      nameKo: GROUPS[id].nameKo,
      nameEn: GROUPS[id].nameEn,
      emoji: GROUPS[id].emoji,
      count: groupCount[id],
      percent: Math.round((groupCount[id] / totalForGroups) * 100),
    }));

    return {
      configured: true,
      total: totalRes.count ?? animalRes.data.length,
      animalRanking,
      groupDistribution,
      recent: recentRes.data,
    };
  } catch {
    return null;
  }
}
