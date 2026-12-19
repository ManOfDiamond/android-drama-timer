import DramaTimer from "./DramaTimer";
import { getDrama } from "./lib/drama";

// Always fetch the latest data from Redis on each request — never cache.
export const dynamic = "force-dynamic";
export const revalidate = 0;

const SITE_CREATED_DATE = "2026-07-10T00:00:00Z";

export default async function Page() {
  const drama = await getDrama();

  return (
    <DramaTimer
      lastDramaDateIST={drama.lastDramaDateIST}
      dramaNumber={drama.dramaNumber}
      sourceUrl={drama.sourceUrl}
      siteCreatedDate={SITE_CREATED_DATE}
    />
  );
}
