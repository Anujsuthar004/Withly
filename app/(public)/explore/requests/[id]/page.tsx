import { ViewEvent } from "@/components/growth";
import Link from "next/link";
import { cache } from "react";
import type { Metadata } from "next";
import { signupUrl } from "@/lib/intent";
import { SharePlan } from "@/components/share-plan";
import { SITE_URL, hasSupabaseEnv } from "@/lib/env";
import { formatDateTime } from "@/lib/utils";



import { PublicPageShell } from "@/components/public-page-shell";
import styles from "@/app/public-design.module.css";
import { getPublicRequestDetail } from "@/lib/supabase/queries";

const load = cache(getPublicRequestDetail);

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { request } = await load(id);
  const robots = { index: false, follow: false };
  if (!request || !hasSupabaseEnv) return { robots, title: "Session preview" };
  // Never put host text, time, identity or venue in social metadata.
  const title = request.lane === "social" ? "Join a focus session" : "Join a coffee walk";
  const description = "One open place on Withly. Review the plan and request to join.";
  const url = new URL("/explore/requests/" + request.id, SITE_URL || "https://withly.in").href;
  const images = [new URL("/opengraph-image", url).href];
  return { robots, title, description, alternates: { canonical: url },
    openGraph: { title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images } };
}

export default async function ExploreRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { request, requestError } = await load(id);

  if (!request && !requestError) {
    return <PublicPageShell><div className={styles.page}>
      <h1>This session is no longer available.</h1>
      <p>It may have filled, expired or been cancelled.</p>
      <Link className="primary-button" href="/explore">Find another session</Link>
    </div></PublicPageShell>;
  }

  if (!request) {
    return (
      <PublicPageShell><div className={styles.page}>
        <section className="setup-banner" role="status" aria-live="polite">
          <p className="kicker">Request</p>
          <h1>Request details are temporarily unavailable.</h1>
          <p>{requestError}</p>
        </section>

        <Link className="ghost-button" href="/explore">Back to explore</Link>
      </div></PublicPageShell>
    );
  }

  return (
    <PublicPageShell><div className={styles.page}>
      <section className="section-title">
        <p className="kicker">Request</p>
        <ViewEvent name="session_view" /><h1>{request.title}</h1>
        <p>Exact meetup details stay private until both people decide to continue.</p>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="kicker">Public preview</p>
            <h2>{hasSupabaseEnv ? "Open · One place" : "Example session"}</h2>
            {request.areaLabel && <p>{request.areaLabel}</p>}
            {request.meetupAt && <p>{formatDateTime(request.meetupAt)}</p>}
          </div>
        </div>

        <p className="request-description">{request.description}</p>
        <div className="tag-row">
          {request.tags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>

        <div className="button-row request-detail-actions">
          {hasSupabaseEnv && <>
            <Link className="primary-button" href={signupUrl("/requests/" + request.id)}>Request to join</Link>
            <SharePlan id={request.id} />
          </>}
          <Link className="ghost-button" href="/explore">
            Back to explore
          </Link>
        </div>
      </section>

      </div></PublicPageShell>
  );
}
