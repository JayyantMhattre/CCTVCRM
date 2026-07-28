import type { NavigationGroup } from './models';

/**
 * Returns only groups (and items) the user can see.
 * Hidden role/permission groups are omitted entirely so dividers do not
 * create empty gaps in the sidebar.
 */
export function getRenderableNavGroups(
  groups: readonly NavigationGroup[],
): NavigationGroup[] {
  return groups
    .filter((group) => group.visible && group.items.some((item) => item.visible))
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.visible),
    }));
}
