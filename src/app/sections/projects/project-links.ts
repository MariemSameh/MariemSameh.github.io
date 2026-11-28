import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import type { Project } from '../../content/models';
import { SocialIcon } from '../../shared/social-icon/social-icon';
import { ICONS } from '../../core/icons/icons';

/** GitHub / live demo links, with honest "coming soon" states when a link is missing. */
@Component({
  selector: 'app-project-links',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, SocialIcon],
  host: { class: 'contents' },
  template: `
    @if (project().repoUrl; as repo) {
      <a [href]="repo" target="_blank" rel="noopener noreferrer" class="btn btn-ghost !min-h-10 !px-4 text-sm">
        <app-social-icon id="github" [size]="15" /> Code
        <span class="sr-only">for {{ project().name }} on GitHub (opens in a new tab)</span>
      </a>
    } @else {
      <span class="chip cursor-default border-dashed !text-fog" title="Repository link not published yet">
        <app-social-icon id="github" [size]="13" /> Repo coming soon
      </span>
    }
    @if (project().liveUrl; as live) {
      <a [href]="live" target="_blank" rel="noopener noreferrer" class="btn btn-ghost !min-h-10 !px-4 text-sm">
        <svg [lucideIcon]="ico.ExternalLink" [size]="15"></svg> Live demo
        <span class="sr-only">of {{ project().name }} (opens in a new tab)</span>
      </a>
    } @else if (showMissingLive()) {
      <span class="chip cursor-default border-dashed !text-fog" title="Live demo link not published yet">
        <svg [lucideIcon]="ico.ExternalLink" [size]="13"></svg> Demo coming soon
      </span>
    }
  `,
})
export class ProjectLinks {
  protected readonly ico = ICONS;
  readonly project = input.required<Project>();
  readonly showMissingLive = input(false);
}
