import { Suspense } from "react";
import { Github } from "lucide-react";
import { ContributionHeatmap, HeatmapSkeleton } from "@/components/sections/contribution-heatmap";
import { gitHubUsername } from "@/lib/contributions";
import type { UiText } from "@/lib/ui-text";
import { getContributionWeeks } from "@/server/services/github";

const LEGEND = [0, 1, 2, 3, 4];

/**
 * The last twelve months on GitHub, one square per day, for the profile linked
 * in the admin. Not shown without that link. The page does not wait for GitHub:
 * the squares arrive when they are ready. Without GITHUB_TOKEN, or when GitHub
 * fails, a short message takes their place.
 */
export function GitHubActivity({ url, text }: { url: string; text: UiText }) {
  const username = gitHubUsername(url);
  if (!username) return null;

  return (
    <div className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h3 className="eyebrow flex items-center gap-2.5">
          <Github aria-hidden="true" size={16} strokeWidth={1.75} className="text-foreground" />
          {text["projects.activity"]}
        </h3>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="link-draw text-sm font-medium text-soft hover:text-foreground"
        >
          @{username}
        </a>
      </div>

      <div className="heat-bleed relative isolate mt-5">
        <div aria-hidden="true" className="heat-glow" />
        <div className="heat-card px-4 py-6 sm:px-5">
          <Suspense fallback={<HeatmapSkeleton />}>
            <Squares username={username} url={url} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function Squares({ username, url }: { username: string; url: string }) {
  const weeks = await getContributionWeeks(username).catch((error: unknown) => {
    console.warn(`[github] activity unavailable (${error instanceof Error ? error.message : "unknown error"})`);
    return null;
  });

  if (!weeks) {
    return (
      <p className="text-sm text-muted-foreground">
        Activity unavailable right now.{" "}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground underline underline-offset-4"
        >
          See it on GitHub
        </a>
      </p>
    );
  }

  return (
    <>
      <ContributionHeatmap weeks={weeks} />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[0.8125rem] text-muted-foreground">
        <p>One square per day. Brighter means more activity.</p>
        <p className="flex items-center gap-2">
          Less
          <span aria-hidden="true" className="flex gap-1">
            {LEGEND.map((level) => (
              <i key={level} data-level={level} className="heat size-3 rounded-[22%] lg:size-3.5 min-[1600px]:size-4" />
            ))}
          </span>
          More
        </p>
      </div>
    </>
  );
}
