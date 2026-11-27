import { clerkMiddleware } from "@clerk/nextjs/server";

// Clerk reads the session on every request. Each private page checks access itself
// (requireFreelancer / requireReviewer redirect to /signin), as Clerk recommends.
export default clerkMiddleware();

export const config = {
  matcher: [
    // Everything except Next internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
