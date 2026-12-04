import WinnersEditor from "@/components/WinnersEditor";
import { getWinners } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminWinnersPage() {
  const winners = await getWinners();
  return (
    <div>
      <h1 className="font-display text-[26px]">Quiz winners</h1>
      <p className="mt-1 text-[14px] text-muted">
        Winners show in the home page gallery and the newest one becomes the
        community spotlight.
      </p>
      <div className="mt-6">
        <WinnersEditor initial={winners} />
      </div>
    </div>
  );
}
