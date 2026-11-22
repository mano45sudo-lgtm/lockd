import { requireFreelancer } from "@/lib/session";
import { isReviewer } from "@/lib/review";
import { pushPublicKey } from "@/lib/notify";
import { AppFrame } from "@/components/lockd/AppFrame";

// Signed-in area: freelancers and reviewers share one app shell.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireFreelancer();
  return (
    <AppFrame
      user={{ name: me.name, email: me.email }}
      reviewer={await isReviewer()}
      demo={process.env.DEMO_MODE === "true"}
      pushKey={pushPublicKey()}
    >
      {children}
    </AppFrame>
  );
}
