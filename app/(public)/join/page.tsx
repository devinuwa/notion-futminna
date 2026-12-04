import JoinForm from "@/components/JoinForm";

export const metadata = {
  title: "Join the community | Notion @ FUTMINNA",
  description:
    "Register as a member of Notion @ FUTMINNA and get your permanent member ID and digital ID card. Free for every FUTMinna student.",
};

export default function JoinPage() {
  return (
    <div className="py-10">
      <p className="text-[13px] font-semibold uppercase tracking-[1.5px] text-green">
        Membership
      </p>
      <h1 className="mt-2 font-display text-[clamp(30px,5vw,44px)] leading-tight">
        Become a member
      </h1>
      <p className="mb-8 mt-3 max-w-[560px] text-[16px] leading-relaxed text-muted">
        One short form, once. You get a permanent member ID and a digital ID
        card you can download right away. Free, for every student at FUTMinna.
      </p>
      <JoinForm />
    </div>
  );
}
