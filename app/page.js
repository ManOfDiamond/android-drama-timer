import DramaTimer from "./DramaTimer";
import { getDrama, getPastDramas, getTotalDramas } from "./lib/drama";

// Always fetch the latest data from Redis on each request — never cache.
export const dynamic = "force-dynamic";
export const revalidate = 0;

const SITE_CREATED_DATE = "2026-07-10T00:00:00Z";

// The time is read along with the drama, once per request, because rendering
// itself should not depend on the clock.
async function loadDrama() {
  const drama = await getDrama();
  return { drama, renderedAt: Date.now() };
}

export default async function Page() {
  const { drama, renderedAt } = await loadDrama();

  return (
    <DramaTimer
      lastDramaDateIST={drama.lastDramaDateIST}
      dramaNumber={getTotalDramas(drama)}
      sourceUrl={drama.sourceUrl}
      pastDramas={getPastDramas(drama)}
      renderedAt={renderedAt}
      siteCreatedDate={SITE_CREATED_DATE}
    />
  );
}
