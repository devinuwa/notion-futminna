import AnnouncementsEditor from "@/components/AnnouncementsEditor";
import { getAnnouncements } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  const announcements = await getAnnouncements();
  return (
    <div>
      <h1 className="font-display text-[26px]">Announcements</h1>
      <p className="mt-1 text-[14px] text-muted">
        Published announcements appear in the home page gallery at once.
        Pinned ones sort first.
      </p>
      <div className="mt-6">
        <AnnouncementsEditor initial={announcements} />
      </div>
    </div>
  );
}
