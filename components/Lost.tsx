"use client";

import { useMenu } from "@/hooks/useMenu";
import { Film } from "@/components/Film";
import { PageLink } from "@/components/PageLink";
import { Paper } from "@/components/Paper";
import { closing } from "@/lib/work";

export function Lost() {
  const { open, turn } = useMenu();

  return (
    <Paper here="" open={open} onTurn={turn} bare>
      <div className="ending">
        <Film source={closing.film} poster={closing.view.image} />
        <div className="midline closing" data-place={open ? "past" : "now"}>
          <h1 className="roll closing-mail">
            <span>Page not found</span>
          </h1>
          <p className="roll">
            <span>This page has moved or never existed.</span>
          </p>
          <p className="roll">
            <span>
              <PageLink href="/work" tone="paper" className="link">
                See the work
              </PageLink>
            </span>
          </p>
        </div>
      </div>
    </Paper>
  );
}
