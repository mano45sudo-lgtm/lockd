/** Prints a new VAPID key pair for web push. Run: pnpm --filter web vapid, then paste into apps/web/.env */
import * as webpush from "web-push";
const { publicKey, privateKey } = webpush.generateVAPIDKeys();
console.log(`VAPID_PUBLIC_KEY="${publicKey}"\nVAPID_PRIVATE_KEY="${privateKey}"\nVAPID_SUBJECT="mailto:you@example.com"`);
