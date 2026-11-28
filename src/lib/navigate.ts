import { scrollToId } from './scroll';
import { ui, type LabTab, type OsAppId } from './store';

/**
 * Resolves a destination string used by the universe, terminal and nav:
 *  - 'os:<app>'   scroll to the Developer OS and open that window
 *  - 'lab:<tab>'  scroll to the Engineering Lab on that tab
 *  - '<id>'       scroll to a chapter / element id
 */
export function navigate(target: string) {
  const [kind, arg] = target.split(':') as [string, string | undefined];
  if (kind === 'os' && arg) {
    scrollToId('os', { focus: false });
    ui.openApp(arg as OsAppId);
    return;
  }
  if (kind === 'lab' && arg) {
    scrollToId('lab', { focus: false });
    ui.openLab(arg as LabTab);
    return;
  }
  scrollToId(kind);
}
